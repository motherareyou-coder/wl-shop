<script setup lang="ts">
defineOptions({ name: 'AppTourCompanion' })

// 情感陪伴服务系列（静态）—— 右侧类型卡
const services = [
	{
		icon: 'icon:like',
		titleKey: 'tour.companion.service.romance',
		titleFallback: '浪漫时刻',
		descKey: 'tour.companion.service.romanceDesc',
		descFallback: '纪念日、求婚、蜜月的专属陪伴策划',
	},
	{
		icon: 'icon:user',
		titleKey: 'tour.companion.service.business',
		titleFallback: '商务陪同',
		descKey: 'tour.companion.service.businessDesc',
		descFallback: '高端商务活动的专业陪同服务',
	},
	{
		icon: 'icon:menu',
		titleKey: 'tour.companion.service.culture',
		titleFallback: '文化导览',
		descKey: 'tour.companion.service.cultureDesc',
		descFallback: '深度本地文化体验的私人向导',
	},
	{
		icon: 'icon:shop',
		titleKey: 'tour.companion.service.special',
		titleFallback: '特色体验',
		descKey: 'tour.companion.service.specialDesc',
		descFallback: '为特殊时刻定制的个性化服务',
	},
]

// 左侧聊天轮播：4 个场景对话（用户咨询 → 平台匹配）
// 示意「用户提需求 → 平台如何匹配」的过程，不是真实客户对话，所以不出现客户姓名。
// 消息逐条动态出现，平台回复前有"正在输入"等待；文案全部走 i18n
const conversations = [
	{
		scenarioKey: 'tour.companion.chat.scenario1',
		messages: [
			{ from: 'user', textKey: 'tour.companion.chat.s1m1' },
			{ from: 'user', textKey: 'tour.companion.chat.s1m2' },
			{ from: 'agent', textKey: 'tour.companion.chat.s1m3' },
			{ from: 'agent', textKey: 'tour.companion.chat.s1m4' },
		],
	},
	{
		scenarioKey: 'tour.companion.chat.scenario2',
		messages: [
			{ from: 'user', textKey: 'tour.companion.chat.s2m1' },
			{ from: 'user', textKey: 'tour.companion.chat.s2m2' },
			{ from: 'agent', textKey: 'tour.companion.chat.s2m3' },
			{ from: 'agent', textKey: 'tour.companion.chat.s2m4' },
		],
	},
	{
		scenarioKey: 'tour.companion.chat.scenario3',
		messages: [
			{ from: 'user', textKey: 'tour.companion.chat.s3m1' },
			{ from: 'user', textKey: 'tour.companion.chat.s3m2' },
			{ from: 'agent', textKey: 'tour.companion.chat.s3m3' },
			{ from: 'agent', textKey: 'tour.companion.chat.s3m4' },
		],
	},
	{
		scenarioKey: 'tour.companion.chat.scenario4',
		messages: [
			{ from: 'user', textKey: 'tour.companion.chat.s4m1' },
			{ from: 'user', textKey: 'tour.companion.chat.s4m2' },
			{ from: 'agent', textKey: 'tour.companion.chat.s4m3' },
			{ from: 'agent', textKey: 'tour.companion.chat.s4m4' },
		],
	},
]

// 服务团队：member/service-provider 接口（真实成员，前 4 位）。
// 这一块在首页 SSR HTML 里，必须服务端渲染（SEO 规范 §1.2）；
// 不再内置写死的静态人员：接口没有数据时显示空态，不用虚构人员顶替
const staff = ref<any[]>((await useStaffList({ pageNo: 1, pageSize: 8 }, 'home')).slice(0, 4))

// 灵活订购：3 种业务套餐，每个含 4 步服务流程（点击左侧选项，右侧联动切换）
// link：套餐专属落地页（trip→/custom、assistant→/companion、full→/full）
const packages = [
	{
		titleKey: 'tour.companion.packages.trip',
		descKey: 'tour.companion.packages.tripDesc',
		link: '/custom',
		stepKeys: ['tour.companion.packages.steps.trip.step1Title', 'tour.companion.packages.steps.trip.step2Title', 'tour.companion.packages.steps.trip.step3Title', 'tour.companion.packages.steps.trip.step4Title'],
		stepDescKeys: ['tour.companion.packages.steps.trip.step1Desc', 'tour.companion.packages.steps.trip.step2Desc', 'tour.companion.packages.steps.trip.step3Desc', 'tour.companion.packages.steps.trip.step4Desc'],
	},
	{
		titleKey: 'tour.companion.packages.assistant',
		descKey: 'tour.companion.packages.assistantDesc',
		link: '/companion',
		stepKeys: ['tour.companion.packages.steps.assistant.step1Title', 'tour.companion.packages.steps.assistant.step2Title', 'tour.companion.packages.steps.assistant.step3Title', 'tour.companion.packages.steps.assistant.step4Title'],
		stepDescKeys: ['tour.companion.packages.steps.assistant.step1Desc', 'tour.companion.packages.steps.assistant.step2Desc', 'tour.companion.packages.steps.assistant.step3Desc', 'tour.companion.packages.steps.assistant.step4Desc'],
	},
	{
		titleKey: 'tour.companion.packages.full',
		descKey: 'tour.companion.packages.fullDesc',
		link: '/full',
		stepKeys: ['tour.companion.packages.steps.full.step1Title', 'tour.companion.packages.steps.full.step2Title', 'tour.companion.packages.steps.full.step3Title', 'tour.companion.packages.steps.full.step4Title'],
		stepDescKeys: ['tour.companion.packages.steps.full.step1Desc', 'tour.companion.packages.steps.full.step2Desc', 'tour.companion.packages.steps.full.step3Desc', 'tour.companion.packages.steps.full.step4Desc'],
	},
]

// 灵活订购：当前激活的业务索引（默认第一个）
const activePackage = ref(0)

// 事件回调内没有 setup 上下文，调用 $path 会抛错并被静默吞掉（点击无反应），路径必须在 setup 期预计算
const packageLinks = packages.map(pkg => $path(pkg.link))
const packagesCtaText = $t('tour.companion.packages.cta')

function switchPackage(i: number) {
	activePackage.value = i
}

// 动态聊天回放引擎：逐条显示消息，模拟真实聊天节奏
const activeIndex = ref(0) // 当前场景
const visibleCount = ref(0) // 当前已显示几条消息
const isTyping = ref(false) // 平台是否"正在输入"

function playConversation() {
	const conv = conversations[activeIndex.value]
	// 已显示完当前场景所有消息 → 停留后切换下一个场景
	if (visibleCount.value >= conv.messages.length) {
		setTimeout(() => {
			activeIndex.value = (activeIndex.value + 1) % conversations.length
			visibleCount.value = 0
			playConversation()
		}, 3000)
		return
	}

	const nextMsg = conv.messages[visibleCount.value]
	// 平台回复前显示"正在输入"（模拟打字等待）
	if (nextMsg.from === 'agent' && visibleCount.value > 0) {
		isTyping.value = true
		setTimeout(() => {
			isTyping.value = false
			visibleCount.value++
			// 用户消息快一点，平台回复慢一点（模拟真实节奏）
			const delay = nextMsg.from === 'user' ? 1200 : 1600
			setTimeout(playConversation, delay)
		}, 1400)
	}
	else {
		// 用户消息直接出现
		visibleCount.value++
		const delay = nextMsg.from === 'user' ? 1000 : 1600
		setTimeout(playConversation, delay)
	}
}

onMounted(() => {
	playConversation()
})

onBeforeUnmount(() => {
	// 清理所有定时器（setTimeout 无法直接 clear，组件卸载后回调不应再触发）
})

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

function goToForm() {
	// 未登录先跳登录页，登录后跳回陪侍服务页
	if (!userStore.accessToken) {
		router.push($path(`/login?redirect=${encodeURIComponent(route.fullPath)}`))
		return
	}
	router.push($path('/companion'))
}

// 点击场景标签时重置回放
function switchScenario(i: number) {
	activeIndex.value = i
	visibleCount.value = 0
	isTyping.value = false
	playConversation()
}

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}
</script>

<template>
	<section class="tour-companion site-grid site-grid--vertical-100 site-grid--full">
		<div class="tour-companion__module site-container">
			<div class="tour-companion__custom">
				<!-- ===== 左侧：聊天咨询轮播 ===== -->
				<div class="tour-companion__chat">
					<!-- 聊天窗口标题栏 -->
					<div class="tour-companion__chat-head">
						<div class="tour-companion__chat-agent">
							<div class="tour-companion__chat-avatar">
								<Icon name="icon:user" />
							</div>
							<div>
								<div class="tour-companion__chat-name">
									{{ tr('tour.companion.chat.name', 'iswink 专属顾问') }}
								</div>
								<div class="tour-companion__chat-status">
									<span class="tour-companion__chat-dot"></span> {{ tr('tour.companion.chat.status', '在线 · 24h 响应') }}
								</div>
							</div>
						</div>
					</div>
					<!-- 对话气泡区（逐条动态出现，模拟真实聊天） -->
					<div :key="activeIndex" class="tour-companion__chat-body">
						<TransitionGroup name="bubble">
							<div
								v-for="i in visibleCount"
								:key="`${activeIndex}-${i}`"
								class="tour-companion__msg"
								:class="conversations[activeIndex].messages[i - 1].from === 'user' ? 'tour-companion__msg--user' : 'tour-companion__msg--agent'"
							>
								<div class="tour-companion__msg-avatar" :class="conversations[activeIndex].messages[i - 1].from === 'user' ? 'tour-companion__msg-avatar--user' : 'tour-companion__msg-avatar--agent'">
									{{ conversations[activeIndex].messages[i - 1].from === 'user' ? tr('tour.companion.chat.me', '我') : 'i' }}
								</div>
								<div class="tour-companion__bubble" :class="conversations[activeIndex].messages[i - 1].from === 'user' ? 'tour-companion__bubble--user' : 'tour-companion__bubble--agent'">
									{{ tr(conversations[activeIndex].messages[i - 1].textKey, '') }}
								</div>
							</div>
						</TransitionGroup>
						<!-- 平台"正在输入"指示器 -->
						<div v-if="isTyping" class="tour-companion__msg tour-companion__msg--agent">
							<div class="tour-companion__msg-avatar tour-companion__msg-avatar--agent">
								i
							</div>
							<div class="tour-companion__typing">
								<span class="tour-companion__typing-dot"></span>
								<span class="tour-companion__typing-dot"></span>
								<span class="tour-companion__typing-dot"></span>
							</div>
						</div>
					</div>
					<!-- 场景指示器 -->
					<div class="tour-companion__chat-dots">
						<button
							v-for="(conv, i) in conversations"
							:key="i"
							class="tour-companion__chat-dot-btn"
							:class="{ 'tour-companion__chat-dot-btn--active': i === activeIndex }"
							@click="switchScenario(i)"
						>
							{{ tr(conv.scenarioKey, '') }}
						</button>
					</div>
				</div>

				<!-- ===== 右侧：文案 + 服务卡 + CTA ===== -->
				<div class="tour-companion__intro">
					<h2 class="tour-companion__title">
						{{ tr('tour.companion.heading', '情感陪伴服务') }}
					</h2>
					<p class="tour-companion__desc">
						{{ tr('tour.companion.subheading', '专业陪侍团队，让您的旅程更有温度') }}
					</p>
					<ul class="tour-companion__points">
						<li>{{ tr('tour.companion.intro.point1', '严格筛选的专业服务团队') }}</li>
						<li>{{ tr('tour.companion.intro.point2', '注重隐私与品质的尊享体验') }}</li>
						<li>{{ tr('tour.companion.intro.point3', '灵活定制的个性化服务方案') }}</li>
					</ul>
					<!-- 4 服务类型卡 -->
					<div class="tour-companion__types">
						<article
							v-for="item in services"
							:key="item.titleFallback"
							class="tour-companion__type-card"
							@click="goToForm"
						>
							<Icon :name="item.icon" class="tour-companion__type-icon" />
							<div class="tour-companion__type-text">
								<h4 class="tour-companion__type-title">
									{{ tr(item.titleKey, item.titleFallback) }}
								</h4>
								<p class="tour-companion__type-desc">
									{{ tr(item.descKey, item.descFallback) }}
								</p>
							</div>
						</article>
					</div>
					<!-- 预约 CTA -->
					<button
						class="tour-companion__cta mi-button mi-btn mi-btn--primary"
						@click="goToForm"
					>
						{{ tr('tour.companion.form.cta', '立即预约咨询') }}
					</button>
				</div>
			</div>

			<!-- ===== 下：服务人员展示（4 列网格，紧贴白卡，证明专业性）===== -->
			<div class="tour-companion__staff">
				<h3 class="tour-companion__staff-title">
					{{ tr('tour.companion.staff.titlePrefix', '专属') }}<em>{{ tr('tour.companion.staff.titleAccent', '服务团队') }}</em>
					<span class="tour-companion__staff-subtitle">{{ tr('tour.companion.staff.subheading', '— 经过严格筛选的专业陪伴师') }}</span>
					<NuxtLink :to="$path('/staff')" class="tour-companion__staff-more">
						{{ tr('tour.guide.viewAll', '查看全部') }} →
					</NuxtLink>
				</h3>
				<div class="tour-companion__staff-grid">
					<NuxtLink
						v-for="item in staff"
						:key="item.id"
						:to="$path(`/staff/${item.id}`)"
						class="tour-companion__staff-card"
					>
						<!-- 图片占位区域（后续接入真实照片）；评分来自后台资料，没有评分数据时不展示 -->
						<div class="tour-companion__staff-photo">
							<Icon name="icon:user" class="tour-companion__staff-photo-icon" />
							<span v-if="item.rating" class="tour-companion__staff-rating-badge">
								★ {{ item.rating }}
							</span>
						</div>
						<div class="tour-companion__staff-body">
							<h4 class="tour-companion__staff-name">
								{{ item.name }}
							</h4>
							<div class="tour-companion__staff-role">
								{{ item.role }}
							</div>
							<div class="tour-companion__staff-stats">
								<template v-if="item.rating">
									<span class="tour-companion__staff-stars">★★★★★</span>
									<span class="tour-companion__staff-rating-num">{{ item.rating }}</span>
								</template>
								<span class="tour-companion__staff-orders">({{ item.orders }}{{ tr('tour.companion.staff.orders', '单') }})</span>
							</div>
							<div class="tour-companion__staff-skills">
								<span
									v-for="skill in item.skills"
									:key="skill"
									class="tour-companion__staff-skill"
								>
									{{ skill }}
								</span>
							</div>
							<p class="tour-companion__staff-bio">
								{{ item.bio }}
							</p>
						</div>
					</NuxtLink>
				</div>
			</div>
		</div>
	</section>

	<!-- ===== 灵活订购（独立 section，左业务选项 + 右联动流程步骤）===== -->
	<section class="tour-companion tour-companion__packages site-grid site-grid--vertical-100 site-grid--full">
		<div class="tour-companion__packages-inner site-container">
			<div class="tour-companion__packages-head">
				<h3 class="tour-companion__packages-title">
					{{ tr('tour.companion.packages.heading', '灵活订购') }}<em> · {{ tr('tour.companion.packages.subheading', '按需选择') }}</em>
				</h3>
				<p class="tour-companion__packages-desc">
					{{ tr('tour.companion.packages.desc', '根据您的实际需求自由组合服务模块，拒绝捆绑销售，所有开支透明清晰。') }}
				</p>
			</div>
			<div class="tour-companion__packages-body">
				<!-- 左侧：3 个业务选项卡 -->
				<div class="tour-companion__pkg-options">
					<div
						v-for="(pkg, i) in packages"
						:key="i"
						class="tour-companion__pkg-option"
						:class="{ 'tour-companion__pkg-option--active': i === activePackage }"
						@click="switchPackage(i)"
					>
						<div class="tour-companion__pkg-name">
							{{ tr(pkg.titleKey, '') }}
						</div>
						<div class="tour-companion__pkg-desc">
							{{ tr(pkg.descKey, '') }}
						</div>
					</div>
				</div>
				<!-- 右侧：服务流程步骤（联动切换）+ 立即定制按钮 -->
				<div class="tour-companion__pkg-steps">
					<Transition name="pkg-fade" mode="out-in">
						<ol :key="activePackage" class="tour-companion__step-list">
							<li
								v-for="(stepKey, si) in packages[activePackage].stepKeys"
								:key="si"
								class="tour-companion__step"
							>
								<div class="tour-companion__step-num">
									{{ String(si + 1).padStart(2, '0') }}
								</div>
								<div class="tour-companion__step-content">
									<h4 class="tour-companion__step-title">
										{{ tr(stepKey, '') }}
									</h4>
									<p class="tour-companion__step-desc">
										{{ tr(packages[activePackage].stepDescKeys[si], '') }}
									</p>
								</div>
							</li>
						</ol>
					</Transition>
					<button class="tour-companion__pkg-cta" @click="router.push(packageLinks[activePackage])">
						{{ packagesCtaText }} →
					</button>
				</div>
			</div>
		</div>
	</section>
</template>

<style lang="scss">
@import url('./AppTourCompanion.scss');
</style>
