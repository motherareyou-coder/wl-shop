<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
// 团队数据：member/service-provider 接口（无静态兜底）

definePageMeta({
	layout: 'travel',
	title: 'Companion Service',
})

// SEO
const route = useRoute()
const { domain } = useRuntimeConfig().public
useSEO({
	routeKey: 'companion',
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Companion Service', url: `${domain}${route.path}` },
	],
})

const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'companion-service' })

// 登录态：仅提交时校验（浏览服务内容不强制登录，与 /full 一致）
const userStore = useUserStore()
const router = useRouter()
// 事件回调内不可调用 $t/$path（无 setup 上下文，抛错被 Vue 静默吞掉 → 游客点提交无任何反馈），文案与路径须在 setup 顶层预计算
const msgNeedLogin = $t('Please sign in first')
const loginRedirect = `${$path('/login')}?redirect=${encodeURIComponent(route.fullPath)}`
async function ensureLogin() {
	if (userStore.accessToken)
		return true
	ElMessage.info(msgNeedLogin)
	router.push(loginRedirect)
	return false
}

// 锚点滚动（Banner 快速入口）
function scrollTo(id: string) {
	document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// 场景卡 / 吸底条：滚动到预约表单
function scrollToForm() {
	document.getElementById('cp-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// 4 种服务场景（2×2 图标卡，文案从 travel.companion.services.* 读取）
const services = [
	{ key: 'romance', icon: 'icon:like' },
	{ key: 'business', icon: 'icon:user' },
	{ key: 'culture', icon: 'icon:menu' },
	{ key: 'special', icon: 'icon:shop' },
]

// 专属服务团队：member/service-provider 接口，无静态兜底。
// 服务端渲染（SEO 规范 §1.2），接口异常时为空数组
const staffList = ref<any[]>(await useStaffList({ pageNo: 1, pageSize: 20 }, 'companion'))

// 服务流程 4 步 + 3 列保障
const processSteps = computed(() => $tm('travel.companion.processSteps') as Array<Record<string, any>>)
const guaranteeList = computed(() => $tm('travel.companion.guarantees') as Array<Record<string, any>>)
const guaranteeIcons = ['icon:shop', 'icon:user', 'icon:like']

// FAQ 手风琴
const faqList = computed(() => $tm('travel.companion.faqs') as Array<Record<string, any>>)
const openFaq = ref<number | null>(0)
function toggleFaq(i: number) {
	openFaq.value = openFaq.value === i ? null : i
}

// 预约表单（字段对齐后台 AppTravelEscortInquiryCreateReqVO，需登录）
const formRef = ref<FormInstance>()
const form = reactive({
	destination: '', // 必填
	startDate: '', // 必填
	endDate: '', // 必填
	languageNeeds: [] as string[],
	serviceTypes: [] as string[],
	travelerCount: 1,
	specialRequirements: '',
	isOwnItinerary: false,
	ownItineraryDesc: '',
})
const langOptList = computed(() => $tm('travel.companion.langOpts') as string[])
const svcTypeOptList = computed(() => $tm('travel.companion.svcTypeOpts') as string[])

const rules = computed<FormRules>(() => ({
	destination: [{ required: true, message: $t('travel.companion.v.destinationRequired'), trigger: 'blur' }],
	startDate: [{ required: true, message: $t('travel.companion.v.startDateRequired'), trigger: 'change' }],
	endDate: [{ required: true, message: $t('travel.companion.v.endDateRequired'), trigger: 'change' }],
}))
const submitting = ref(false)
const submitted = ref(false)
const submittedInquiryId = ref<number | null>(null)
const msgFillRequired = $t('Please fill in the required fields')

async function submit() {
	if (!formRef.value)
		return
	if (!await ensureLogin())
		return
	await formRef.value.validate(async (valid) => {
		if (!valid) {
			ElMessage.info(msgFillRequired)
			return
		}
		submitting.value = true
		try {
			// 对接 /travel/escort-inquiry/create（需登录）
			const result = await $api<number>('travel/escort-inquiry/create', {
				method: 'post',
				body: {
					destination: form.destination,
					startDate: form.startDate,
					endDate: form.endDate,
					languageNeeds: form.languageNeeds.length ? JSON.stringify(form.languageNeeds) : undefined,
					serviceTypes: form.serviceTypes.length ? JSON.stringify(form.serviceTypes) : undefined,
					travelerCount: form.travelerCount || undefined,
					specialRequirements: form.specialRequirements || undefined,
					isOwnItinerary: form.isOwnItinerary,
					ownItineraryDesc: form.isOwnItinerary ? form.ownItineraryDesc : undefined,
				},
			})
			submittedInquiryId.value = result
			submitted.value = true
			gtag('event', 'generate_lead', { source: 'companion-page' })
		}
		catch {}
		finally { submitting.value = false }
	})
}

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}
</script>

<template>
	<div class="companion-page">
		<!-- ① Banner 引导条（黑金渐变，同首页 Banner 皮肤） -->
		<section class="cp-banner">
			<div class="cp-banner__inner">
				<div class="cp-banner__badge">
					{{ tr('travel.companion.badge', '✦ 专业情感陪伴服务') }}
				</div>
				<h1 class="cp-banner__title">
					{{ tr('travel.companion.bannerTitlePre', '私人情感助理 · 让旅程更有') }}<span>{{ tr('travel.companion.bannerTitleAccent', '温度') }}</span>
				</h1>
				<p class="cp-banner__sub">
					{{ tr('travel.companion.bannerSub', '专业陪侍团队 · 严格筛选 · 隐私保护 · 全程保障') }}
				</p>
				<div class="cp-banner__anchors">
					<a href="#cp-scenes" @click.prevent="scrollTo('cp-scenes')">{{ tr('travel.companion.anchorScenes', '服务场景') }}</a>
					<a href="#cp-staff" @click.prevent="scrollTo('cp-staff')">{{ tr('travel.companion.anchorStaff', '陪侍师团队') }}</a>
					<a href="#cp-flow" @click.prevent="scrollTo('cp-flow')">{{ tr('travel.companion.anchorFlow', '服务流程') }}</a>
					<a href="#cp-faq" @click.prevent="scrollTo('cp-faq')">{{ tr('travel.companion.anchorFaq', '常见问题') }}</a>
				</div>
			</div>
		</section>

		<!-- ② 主体双栏：左内容流 + 右侧 sticky 预约卡 -->
		<div class="cp-split">
			<main class="cp-main">
				<!-- 四种场景（2×2 图标卡） -->
				<section id="cp-scenes" class="cp-sec">
					<h2 class="cp-sec__title">
						{{ tr('travel.companion.scenesTitle', '四种场景') }}<em>{{ tr('travel.companion.scenesTitleAccent', ' · 按需选择') }}</em>
					</h2>
					<div class="cp-scenes">
						<button
							v-for="item in services" :key="item.key" type="button"
							class="cp-scene" @click="scrollToForm"
						>
							<span class="cp-scene__icon-wrap"><Icon :name="item.icon" class="cp-scene__icon" /></span>
							<div class="cp-scene__text">
								<h4>{{ $t(`travel.companion.services.${item.key}.name`) }}<span>{{ $t(`travel.companion.services.${item.key}.price`) }}</span></h4>
								<p>{{ $t(`travel.companion.services.${item.key}.desc`) }}</p>
							</div>
						</button>
					</div>
				</section>

				<!-- 专属服务团队（强化：大照片区 + 评分/单数 + 语言 + 技能 + 简介 + 客户评价 + 详情/预约） -->
				<section id="cp-staff" class="cp-sec">
					<h2 class="cp-sec__title">
						{{ tr('travel.companion.staffSectionTitle', '专属服务团队') }}<em>{{ tr('travel.companion.staffSectionSub', '— 经过严格筛选的专业陪伴师') }}</em>
						<NuxtLink :to="$path('/staff')" class="cp-sec__more">
							{{ tr('travel.companion.staffViewAll', '查看全部') }} →
						</NuxtLink>
					</h2>
					<div class="cp-staff">
						<article v-for="staff in staffList" :key="staff.id" class="cp-staff__card">
							<div class="cp-staff__photo">
								<span class="cp-staff__avatar">{{ staff.name.slice(0, 1) }}</span>
							</div>
							<div class="cp-staff__body">
								<div class="cp-staff__row">
									<h4 class="cp-staff__name">
										{{ staff.name }}
									</h4>
								</div>
								<!-- 没有真实的评价数据：不显示星级、评分和接单数 -->
								<div class="cp-staff__role">
									{{ staff.role }}
								</div>
								<div class="cp-staff__langs">
									<span class="cp-staff__langs-label">{{ tr('travel.companion.staffLangs', '语言') }}</span>
									{{ staff.languages.join(' / ') }}
								</div>
								<div class="cp-staff__skills">
									<span v-for="(skill, si) in staff.skills" :key="si" class="cp-staff__skill">{{ skill }}</span>
								</div>
								<p class="cp-staff__bio">
									{{ staff.bio }}
								</p>
								<div v-if="staff.reviews && staff.reviews.length" class="cp-staff__review">
									<p class="cp-staff__review-text">
										"{{ staff.reviews[0].text }}"
									</p>
									<p class="cp-staff__review-author">
										— {{ staff.reviews[0].author }}
									</p>
								</div>
								<div class="cp-staff__actions">
									<NuxtLink :to="$path(`/staff/${staff.id}`)" class="cp-staff__detail">
										{{ tr('travel.companion.staffViewDetail', '查看详情') }} →
									</NuxtLink>
									<button class="cp-staff__book" @click="scrollToForm">
										{{ tr('travel.companion.staffBook', '预约 TA') }}
									</button>
								</div>
							</div>
						</article>
					</div>
				</section>

				<!-- 服务流程 + 保障（白卡：2×2 步骤 + 3 列保障条） -->
				<section id="cp-flow" class="cp-sec">
					<h2 class="cp-sec__title">
						{{ tr('travel.companion.processTitle', '服务流程') }}<em>{{ tr('travel.companion.processTitleAccent', ' · 全程透明') }}</em>
					</h2>
					<div class="cp-flow">
						<div class="cp-flow__steps">
							<div v-for="(step, i) in processSteps" :key="i" class="cp-flow__step">
								<span class="cp-flow__no">{{ String(i + 1).padStart(2, '0') }}</span>
								<div>
									<h4>{{ step.title }}</h4>
									<p>{{ step.desc }}</p>
								</div>
							</div>
						</div>
						<div class="cp-flow__guarantees">
							<div v-for="(g, i) in guaranteeList" :key="i" class="cp-flow__guarantee">
								<Icon :name="guaranteeIcons[i] || 'icon:like'" />
								<div>
									<h5>{{ g.title }}</h5>
									<p>{{ g.desc }}</p>
								</div>
							</div>
						</div>
					</div>
				</section>

				<!-- FAQ（手风琴） -->
				<section id="cp-faq" class="cp-sec">
					<h2 class="cp-sec__title">
						{{ $t('travel.companion.faqTitle') }}
					</h2>
					<div class="cp-faq">
						<div v-for="(faq, i) in faqList" :key="i" class="cp-faq__item">
							<button class="cp-faq__question" @click="toggleFaq(i)">
								<span>{{ faq.q }}</span>
								<span class="cp-faq__arrow" :class="{ 'cp-faq__arrow--up': openFaq === i }">›</span>
							</button>
							<Transition name="faq-slide">
								<div v-if="openFaq === i" class="cp-faq__answer">
									<p>{{ faq.a }}</p>
								</div>
							</Transition>
						</div>
					</div>
				</section>

				<!-- 交叉导流：行程也想一起定制 → 全套尊享 -->
				<section class="cp-cross">
					<div class="cp-cross__text">
						<h4>{{ tr('travel.companion.crossHint', '行程也想一起定制？') }}</h4>
						<p>{{ tr('travel.companion.crossDesc', '行程定制 + 陪侍服务一次提交，双团队协同，全程一个管家') }}</p>
					</div>
					<NuxtLink :to="$path('/full')" class="cp-cross__link">
						{{ tr('travel.companion.crossLink', '了解全套尊享服务') }} →
					</NuxtLink>
				</section>
			</main>

			<!-- ③ 右侧 sticky 预约卡（≤1024px 落到内容流末尾） -->
			<aside id="cp-form" class="cp-aside">
				<div class="cp-book">
					<!-- 成功态 -->
					<div v-if="submitted" class="cp-book__success">
						<div class="cp-book__success-icon">
							✓
						</div>
						<h3>{{ $t('travel.companion.successTitle') }}</h3>
						<p>{{ $t('travel.companion.successDesc1') }}</p>
						<p>{{ $t('travel.companion.successDesc2') }}</p>
						<NuxtLink :to="$path('/user/my-travel?tab=escort')" class="cp-book__submit cp-book__submit--link">
							{{ $t('travel.companion.viewMyBooking') }}
						</NuxtLink>
					</div>

					<!-- 表单态 -->
					<template v-else>
						<h3 class="cp-book__heading">
							{{ tr('tour.companion.form.title', '预约陪侍服务') }}
						</h3>
						<p class="cp-book__sub">
							{{ $t('travel.companion.successDesc1') }}
						</p>
						<el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="cp-book__form">
							<el-form-item :label="`${$t('travel.companion.destination')} *`" prop="destination">
								<el-input v-model="form.destination" :placeholder="$t('travel.companion.destinationPlaceholder')" />
							</el-form-item>
							<div class="cp-book__row">
								<el-form-item :label="`${$t('travel.companion.startDate')} *`" prop="startDate">
									<el-date-picker v-model="form.startDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('travel.companion.startDatePlaceholder')" style="width:100%" />
								</el-form-item>
								<el-form-item :label="`${$t('travel.companion.endDate')} *`" prop="endDate">
									<el-date-picker v-model="form.endDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('travel.companion.endDatePlaceholder')" style="width:100%" />
								</el-form-item>
							</div>
							<div class="cp-book__row">
								<el-form-item :label="$t('travel.companion.travelerCount')">
									<el-input-number v-model="form.travelerCount" :min="1" :max="50" />
								</el-form-item>
							</div>
							<el-form-item :label="$t('travel.companion.serviceType')">
								<div class="cp-book__chips">
									<button
										v-for="(svc, si) in svcTypeOptList" :key="si" type="button"
										class="cp-book__chip" :class="{ 'cp-book__chip--on': form.serviceTypes.includes(svc) }"
										@click="form.serviceTypes.includes(svc) ? form.serviceTypes.splice(form.serviceTypes.indexOf(svc), 1) : form.serviceTypes.push(svc)"
									>
										{{ svc }}
									</button>
								</div>
							</el-form-item>
							<el-form-item :label="$t('travel.companion.language')">
								<div class="cp-book__chips">
									<button
										v-for="(lang, li) in langOptList" :key="li" type="button"
										class="cp-book__chip" :class="{ 'cp-book__chip--on': form.languageNeeds.includes(lang) }"
										@click="form.languageNeeds.includes(lang) ? form.languageNeeds.splice(form.languageNeeds.indexOf(lang), 1) : form.languageNeeds.push(lang)"
									>
										{{ lang }}
									</button>
								</div>
							</el-form-item>
							<el-form-item :label="$t('travel.companion.ownItinerary')">
								<el-checkbox v-model="form.isOwnItinerary">
									{{ $t('travel.companion.ownItineraryDesc') }}
								</el-checkbox>
							</el-form-item>
							<el-form-item v-if="form.isOwnItinerary" :label="$t('travel.companion.itineraryDesc')">
								<el-input v-model="form.ownItineraryDesc" type="textarea" :rows="2" :placeholder="$t('travel.companion.itineraryDescPlaceholder')" />
							</el-form-item>
							<el-form-item :label="$t('travel.companion.specialReq')">
								<el-input
									v-model="form.specialRequirements" type="textarea" :rows="2"
									:placeholder="$t('travel.companion.specialReqPlaceholder')"
								/>
							</el-form-item>
							<button type="button" class="cp-book__submit" :disabled="submitting" @click="submit">
								{{ submitting ? $t('travel.companion.submitting') : tr('tour.companion.form.cta', '立即预约咨询') }}
							</button>
						</el-form>
						<div class="cp-book__trust">
							<span>✓ {{ tr('travel.companion.formTrustPrivacy', '隐私保护') }}</span>
							<span>✓ {{ tr('travel.companion.formTrustCancel', '免费取消') }}</span>
							<span>✓ {{ tr('travel.companion.formTrustPayLater', '满意付款') }}</span>
						</div>
						<p class="cp-book__note">
							{{ tr('travel.companion.formNote', '无需预付 · 确认方案后再付款') }}
						</p>
					</template>
				</div>
			</aside>
		</div>

		<!-- ④ 移动端吸底转化条（≤1024px 显示；提交后隐藏） -->
		<div v-if="!submitted" class="cp-mobile-bar" @click="scrollToForm">
			<div class="cp-mobile-bar__info">
				<!-- 不写未经确认的起价（原为占位数字且币种显示有误）：按方案报价 -->
				<b>{{ $t('travel.companion.barPrice') }}</b>
				{{ tr('travel.companion.barDesc', '2 小时内匹配认证陪侍师') }}
			</div>
			<span class="cp-mobile-bar__cta">{{ tr('travel.companion.barCta', '立即预约') }}</span>
		</div>
	</div>
</template>

<style lang="scss" scoped>
@import url('./companion.scss');
</style>
