<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { buildDestinationCards } from '~/config/destinations'

definePageMeta({
	layout: 'travel',
	title: 'Full Service',
})

// SEO
const route = useRoute()
const { domain } = useRuntimeConfig().public
useSEO({
	routeKey: 'full',
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Full Service', url: `${domain}${route.path}` },
	],
})

const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'full-service' })

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}

// ===== 右栏：目的地精选条（数据同 /custom PlanZone，文案走 tour.customPage.dest.*）=====
// 照片是自家存储上的实景图；天数和预算取自行程库里对应的示例行程（预算是明确标注的估算），
// 没有示例行程的目的地不显示天数和价格，不写占位数字
// 行程库全站共用一份请求（见 useTripApi），和顶部导航菜单、/case 列表页同源
const trips = await useAllTrips()
const FULL_DESTINATIONS = ['beijing', 'chengdu', 'xian', 'yunnan']
const destinations = computed(() =>
	buildDestinationCards(trips)
		.filter(d => FULL_DESTINATIONS.includes(d.key))
		.map(d => ({
			...d,
			name: tr(`tour.customPage.dest.${d.key}.name`, d.key),
			desc: tr(`tour.customPage.dest.${d.key}.desc`, ''),
			daysLabel: d.days ? $t('tour.caseList.daysLabel', { n: d.days }) : '',
		})),
)

// ===== 右栏：陪侍师精选 4 位（黑金照片大卡）+ 四大场景小卡 =====
const staffList = ref<any[]>([])
const sceneKeys = ['romance', 'business', 'culture', 'special']
const scenes = computed(() => sceneKeys.map(key => ({
	key,
	name: $t(`travel.companion.services.${key}.name`),
	price: $t(`travel.companion.services.${key}.price`),
})))

// ===== 右栏：行程参考 3 个（复用行程库，卡片用共用组件 TripCard）=====
const cases = ref<any[]>([])

// 团队与行程数据：全部来自后端接口（无静态兜底），在服务端取好直接进入 SSR HTML（SEO 规范 §1.2）
staffList.value = (await useStaffList({ pageNo: 1, pageSize: 8 }, 'full')).slice(0, 4)
// 行程库接口的顺序是「置顶首页的在前、其余最新在前」，取前 3 条即精选
cases.value = trips.slice(0, 3)

// ===== 右栏：保障 + 数据带 / FAQ =====
const guarantees = computed(() => $tm('travel.full.guarantees') as Array<Record<string, any>>)
const stats = computed(() => $tm('travel.full.stats') as Array<Record<string, any>>)
const faqList = computed(() => $tm('travel.full.faqs') as Array<Record<string, any>>)
const openFaq = ref<number | null>(0)
function toggleFaq(i: number) {
	openFaq.value = openFaq.value === i ? null : i
}

// ===== 瀑布渐入（进入视口上浮；尊重系统减弱动态由 CSS 处理）=====
let io: IntersectionObserver | null = null
onMounted(() => {
	io = new IntersectionObserver((entries) => {
		entries.forEach((e) => {
			if (e.isIntersecting) {
				e.target.classList.add('fl-in')
				io?.unobserve(e.target)
			}
		})
	}, { threshold: 0.12 })
	document.querySelectorAll('.fl-wf').forEach(el => io?.observe(el))
})
onBeforeUnmount(() => {
	io?.disconnect()
	io = null
})

// ===== 左侧组合表单（对接 travel/inquiry/create，needEscort=true 标识组合线索）=====
const formRef = ref<FormInstance>()
const form = reactive({
	email: '', // 接口必填
	destination: '', // 必填（可点目的地卡带入）
	startDate: '', // 必填
	endDate: '', // 选填（inquiry 接口已有 endDate 字段，直传）
	travelerCount: 1,
	budget: '',
	scenes: [] as string[],
	langs: [] as string[],
	specialRequirements: '',
})
const langOpts = computed(() => $tm('travel.companion.langOpts') as string[])
// 预算档位是客户自选的区间（每人），不是报价；与 /custom 的档位保持一致
const budgetOpts = ['Under $1,500', '$1,500-3,000', '$3,000-6,000', '$6,000+']

const rules = computed<FormRules>(() => ({
	email: [
		{ required: true, message: $t('travel.full.v.emailRequired'), trigger: 'blur' },
		{ type: 'email', message: $t('travel.full.v.emailFormat'), trigger: 'blur' },
	],
	destination: [{ required: true, message: $t('travel.full.v.destinationRequired'), trigger: 'blur' }],
	startDate: [{ required: true, message: $t('travel.full.v.startDateRequired'), trigger: 'change' }],
}))

// 目的地点选：卡片选中态与表单值双向同步（同 /custom），金框闪烁反馈
const selectedDest = computed(() => destinations.value.find(d => d.name === form.destination))
const destFlash = ref(false)
let destFlashTimer: ReturnType<typeof setTimeout> | null = null
function selectDest(name: string) {
	form.destination = form.destination === name ? '' : name
	destFlash.value = false
	requestAnimationFrame(() => {
		destFlash.value = true
		if (destFlashTimer)
			clearTimeout(destFlashTimer)
		destFlashTimer = setTimeout(() => (destFlash.value = false), 1200)
	})
}
onBeforeUnmount(() => {
	if (destFlashTimer)
		clearTimeout(destFlashTimer)
})

// 事件回调内不可调用 $t（setup 上下文限制），文案一律预计算
const msgFillRequired = $t('Please fill in the required fields')
const msgSubmitOk = $t('Submitted successfully, a planner will contact you soon!')

const submitting = ref(false)
const submitted = ref(false)
const submittedInquiryId = ref<number | null>(null)

async function submit() {
	if (!formRef.value)
		return
	await formRef.value.validate(async (valid) => {
		if (!valid) {
			ElMessage.info(msgFillRequired)
			return
		}
		submitting.value = true
		try {
			const result = await $api<number>('travel/inquiry/create', {
				method: 'post',
				body: {
					email: form.email,
					destination: form.destination,
					startDate: form.startDate,
					travelerCount: form.travelerCount || undefined,
					budget: form.budget || undefined,
					preferences: [...form.scenes, ...form.langs].length
						? JSON.stringify([...form.scenes, ...form.langs])
						: undefined,
					endDate: form.endDate || undefined,
					specialRequirements: form.specialRequirements || undefined,
					serviceType: 2, // 全套尊享（行程定制 + 陪侍组合）
					needEscort: true, // 组合线索标识：行程 + 陪侍
				},
			})
			submittedInquiryId.value = result
			submitted.value = true
			ElMessage.success(msgSubmitOk)
			gtag('event', 'generate_lead', { source: 'full-service-page' })
		}
		catch {}
		finally { submitting.value = false }
	})
}

function scrollToForm() {
	document.getElementById('full-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
	<div class="full-page">
		<!-- ① Hero（黑金渐变 560，规格同 /custom） -->
		<section class="fl-hero">
			<div class="fl-hero__inner">
				<div class="fl-hero__badge">
					{{ $t('travel.full.badge') }}
				</div>
				<h1 class="fl-hero__title">
					{{ $t('travel.full.bannerTitlePre') }}<br><span>{{ $t('travel.full.bannerTitleAccent') }}</span>
				</h1>
				<p class="fl-hero__sub">
					{{ $t('travel.full.bannerSub') }}
				</p>
				<!-- 不写未经确认的起价：用服务口径代替数字 -->
				<p class="fl-hero__price">
					{{ $t('travel.full.heroPricePre') }} <b>{{ $t('travel.full.heroPrice') }}</b> · {{ $t('travel.full.heroPriceSuf') }}
				</p>
				<a href="#full-form" class="fl-btn-gold" @click.prevent="scrollToForm">{{ $t('travel.full.heroCta') }}</a>
			</div>
		</section>

		<!-- ② 双栏：左 sticky 组合表单 + 右瀑布内容流 -->
		<div class="fl-split">
			<!-- 左：组合表单 -->
			<aside id="full-form" class="fl-aside">
				<div class="fl-book">
					<!-- 成功态 -->
					<div v-if="submitted" class="fl-book__success">
						<div class="fl-book__success-icon">
							✓
						</div>
						<h4>{{ $t('travel.full.successTitle') }}</h4>
						<p>{{ $t('travel.full.successDesc') }}</p>
						<NuxtLink :to="$path('/user/my-travel')" class="fl-book__success-link">
							{{ $t('travel.full.viewMyBooking') }} →
						</NuxtLink>
					</div>

					<!-- 表单态 -->
					<template v-else>
						<h3 class="fl-book__heading">
							{{ $t('travel.full.formHeading') }}
						</h3>
						<p class="fl-book__sub">
							{{ $t('travel.full.formSub') }}
						</p>
						<el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="fl-book__form">
							<div class="fl-fs-label">
								{{ $t('travel.full.fsTrip') }}
							</div>
							<div class="fl-fgrid">
								<el-form-item :label="`${$t('travel.full.email')} *`" prop="email">
									<el-input v-model="form.email" :placeholder="$t('travel.full.emailPlaceholder')" />
								</el-form-item>
								<el-form-item :label="`${$t('travel.full.destination')} *`" prop="destination">
									<el-input
										v-model="form.destination" :class="{ 'fl-flash': destFlash }"
										:placeholder="$t('travel.full.destPlaceholder')"
									/>
								</el-form-item>
								<el-form-item :label="`${$t('travel.full.startDate')} *`" prop="startDate">
									<el-date-picker v-model="form.startDate" type="date" value-format="YYYY-MM-DD" style="width:100%" />
								</el-form-item>
								<el-form-item :label="$t('travel.full.endDate')">
									<el-date-picker v-model="form.endDate" type="date" value-format="YYYY-MM-DD" style="width:100%" />
								</el-form-item>
								<el-form-item :label="$t('travel.full.travelers')">
									<el-input-number v-model="form.travelerCount" :min="1" :max="50" />
								</el-form-item>
								<el-form-item :label="$t('travel.full.budget')">
									<el-select v-model="form.budget" :placeholder="$t('travel.full.budgetPlaceholder')" clearable>
										<el-option v-for="b in budgetOpts" :key="b" :label="b" :value="b" />
									</el-select>
								</el-form-item>
							</div>

							<div class="fl-fs-label fl-fs-label--gap">
								{{ $t('travel.full.fsComp') }}
							</div>
							<el-form-item :label="$t('travel.full.sceneLabel')">
								<div class="fl-chips">
									<button
										v-for="s in scenes" :key="s.key" type="button"
										class="fl-chip" :class="{ 'fl-chip--on': form.scenes.includes(s.name) }"
										@click="form.scenes.includes(s.name) ? form.scenes.splice(form.scenes.indexOf(s.name), 1) : form.scenes.push(s.name)"
									>
										{{ s.name }}
									</button>
								</div>
							</el-form-item>
							<el-form-item :label="$t('travel.full.langLabel')">
								<div class="fl-chips">
									<button
										v-for="(lang, li) in langOpts" :key="li" type="button"
										class="fl-chip" :class="{ 'fl-chip--on': form.langs.includes(lang) }"
										@click="form.langs.includes(lang) ? form.langs.splice(form.langs.indexOf(lang), 1) : form.langs.push(lang)"
									>
										{{ lang }}
									</button>
								</div>
							</el-form-item>
							<el-form-item :label="$t('travel.full.reqLabel')">
								<el-input
									v-model="form.specialRequirements" type="textarea" :rows="2"
									:placeholder="$t('travel.full.reqPlaceholder')"
								/>
							</el-form-item>
							<button type="button" class="fl-book__submit" :disabled="submitting" @click="submit">
								{{ submitting ? $t('travel.full.submitting') : $t('travel.full.submit') }}
							</button>
						</el-form>
						<div class="fl-book__trust">
							<span>{{ $t('travel.full.trustPrivacy') }}</span>
							<span>{{ $t('travel.full.trustFree') }}</span>
							<span>{{ $t('travel.full.trustNoPrepay') }}</span>
						</div>
					</template>
				</div>
			</aside>

			<!-- 右：瀑布内容流 -->
			<main class="fl-flow">
				<!-- 行程定制核心（目的地可点选填入表单） -->
				<section class="fl-wf">
					<h2 class="fl-sec__title">
						<span class="fl-tag fl-tag--custom">{{ $t('travel.full.customTag') }}</span>
						{{ $t('travel.full.customTitle') }}
						<NuxtLink :to="$path('/custom')" class="fl-sec__more">
							{{ $t('travel.full.more') }}
						</NuxtLink>
					</h2>
					<div class="fl-card">
						<div class="fl-dest-strip">
							<button
								v-for="d in destinations" :key="d.key" type="button"
								class="fl-dest" :class="{ 'fl-dest--on': selectedDest?.key === d.key }"
								@click="selectDest(d.name)"
							>
								<TripPhoto
									v-if="d.photo"
									:src="d.photo"
									:alt="d.alt || d.name"
									class="fl-dest__image"
									:width="640"
									:height="427"
									sizes="240px"
								/>
								<!-- 预算是示例行程的估算起价（原文带 Est.）；没有示例行程的目的地不显示价格 -->
								<span v-if="d.budget" class="fl-dest__price">{{ d.budget }}</span>
								<span class="fl-dest__body">
									<h4>{{ d.name }}<small v-if="d.daysLabel">{{ d.daysLabel }}</small></h4>
									<p>{{ d.desc }}</p>
								</span>
							</button>
						</div>
						<div class="fl-mini-flow">
							<div class="fl-mini-flow__step">
								<span class="fl-mini-flow__no">01</span>{{ tr('tour.process.step1.title', '提交需求') }}
							</div>
							<div class="fl-mini-flow__step">
								<span class="fl-mini-flow__no">02</span>{{ tr('tour.process.step2.title', '匹配方案') }}
							</div>
							<div class="fl-mini-flow__step">
								<span class="fl-mini-flow__no">03</span>{{ tr('tour.process.step3.title', '确认行程') }}
							</div>
							<div class="fl-mini-flow__step">
								<span class="fl-mini-flow__no">04</span>{{ tr('tour.process.step4.title', '落地服务') }}
							</div>
						</div>
						<ul class="fl-points">
							<li v-for="(p, pi) in $tm('travel.full.pointsTrip')" :key="pi">
								{{ p }}
							</li>
						</ul>
					</div>
				</section>

				<!-- 陪侍服务核心（陪侍师大卡上置 + 场景小卡下置） -->
				<section class="fl-wf">
					<h2 class="fl-sec__title">
						<span class="fl-tag fl-tag--comp">{{ $t('travel.full.compTag') }}</span>
						{{ $t('travel.full.compTitle') }}
						<NuxtLink :to="$path('/companion')" class="fl-sec__more">
							{{ $t('travel.full.more') }}
						</NuxtLink>
					</h2>
					<div class="fl-card">
						<div class="fl-staff-grid">
							<NuxtLink
								v-for="staff in staffList" :key="staff.id"
								:to="$path(`/staff/${staff.id}`)" class="fl-staff"
							>
								<div class="fl-staff__photo">
									<span class="fl-staff__avatar">{{ staff.name.slice(0, 1) }}</span>
								</div>
								<div class="fl-staff__body">
									<h4>{{ staff.name }}</h4>
									<div class="fl-staff__role">
										{{ staff.role }}
									</div>
									<!-- 没有真实的评价数据：不显示星级、评分和接单数 -->
									<div class="fl-staff__langs">
										<span v-for="(l, li) in staff.languages" :key="li">{{ l }}</span>
									</div>
								</div>
							</NuxtLink>
						</div>
						<div class="fl-scene-grid">
							<div v-for="s in scenes" :key="s.key" class="fl-scene">
								<h4>{{ s.name }}<span>{{ s.price }}</span></h4>
							</div>
						</div>
						<ul class="fl-points">
							<li v-for="(p, pi) in $tm('travel.full.pointsComp')" :key="pi">
								{{ p }}
							</li>
						</ul>
					</div>
				</section>

				<!-- 行程参考 ×3：规划团队整理的示例行程（卡片上标 Sample Itinerary），不写成客户故事 -->
				<section v-if="cases.length" class="fl-wf">
					<h2 class="fl-sec__title">
						{{ $t('travel.full.caseTitle') }}
						<NuxtLink :to="$path('/case')" class="fl-sec__more">
							{{ $t('travel.full.caseMore') }} →
						</NuxtLink>
					</h2>
					<div class="fl-cases">
						<TripCard v-for="c in cases" :key="c.id" :item="c" heading="h3" />
					</div>
				</section>

				<!-- 保障 + 数据带 -->
				<section class="fl-wf">
					<h2 class="fl-sec__title">
						{{ $t('travel.full.guaranteeTitle') }}
					</h2>
					<div class="fl-card">
						<div class="fl-stats">
							<div v-for="(s, si) in stats" :key="si">
								<b>{{ s.num }}</b><span>{{ s.label }}</span>
							</div>
						</div>
						<div class="fl-g-list">
							<div v-for="(g, gi) in guarantees" :key="gi" class="fl-g-row">
								<div class="fl-g-row__body">
									<h5><small>{{ g.tag }}</small>{{ g.title }}</h5>
									<p>{{ g.desc }}</p>
								</div>
							</div>
						</div>
					</div>
				</section>

				<!-- FAQ -->
				<section class="fl-wf">
					<h2 class="fl-sec__title">
						{{ tr('travel.full.faqTitle', 'FAQ') }}
					</h2>
					<div class="fl-faq">
						<div v-for="(f, fi) in faqList" :key="fi" class="fl-faq__item">
							<button class="fl-faq__q" @click="toggleFaq(fi)">
								<span>{{ f.q }}</span>
								<span class="fl-faq__arrow" :class="{ 'fl-faq__arrow--up': openFaq === fi }">›</span>
							</button>
							<Transition name="fl-faq-slide">
								<div v-if="openFaq === fi" class="fl-faq__a">
									<p>{{ f.a }}</p>
								</div>
							</Transition>
						</div>
					</div>
				</section>

				<!-- FAQ 后兜底 CTA（≤1024px 显示） -->
				<section class="fl-endcta">
					<div class="fl-endcta__text">
						<b>{{ $t('travel.full.barPrice') }}</b>
						<span>{{ $t('travel.full.endctaText') }}</span>
					</div>
					<button class="fl-endcta__btn" @click="scrollToForm">
						{{ $t('travel.full.endctaBtn') }}
					</button>
				</section>
			</main>
		</div>

		<!-- ③ 移动端吸底转化条（≤1024px；提交后隐藏） -->
		<div v-if="!submitted" class="fl-mobile-bar" @click="scrollToForm">
			<div class="fl-mobile-bar__info">
				<b>{{ $t('travel.full.barPrice') }}</b>
				{{ $t('travel.full.barDesc') }}
			</div>
			<span class="fl-mobile-bar__cta">{{ $t('travel.full.barCta') }}</span>
		</div>
	</div>
</template>

<style lang="scss" scoped>
@import url('./full.scss');
</style>
