<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { flattenCategories, useGuideCategories } from '~/composables/useGuideApi'
import { useFileMetaMap } from '~/composables/useSiteContent'
import { buildDestinationCards, destinationCategories } from '~/config/destinations'
import { LEGACY_TRIP_BY_SLUG } from '~/config/legacy-content'
import { photoCredits } from '~/config/trip-photos'

defineOptions({ name: 'CustomPlanZone' })
const notify = useSiteFeedback()

// ===== 目的地横向卡片带（照片卡，点选带入表单）=====
// 目的地的名称、一句话介绍、封面图都是后台的分类数据（导航里排在第一个的一级分类下的子分类）；
// 天数和预算取自归属到该分类、排在最前的示例行程（预算是明确标注的估算），没有示例行程的目的地不显示天数和价格。
// 分类树和行程库全站各共用一份请求（和导航菜单、/case 列表页同源）；卡片是页面主体内容，服务端渲染（SEO 规范 §1.2）
const [{ data: categoryTree }, trips] = await Promise.all([useGuideCategories(), useAllTrips()])
// 卡片照片的说明和署名存后台文件表：按地址批量取（复用缓存，不额外发请求）
const cardPhotoMeta = await useFileMetaMap(
	buildDestinationCards(destinationCategories(flattenCategories(categoryTree.value)), []).map(d => d.photo),
)
const destCards = computed(() =>
	buildDestinationCards(destinationCategories(flattenCategories(categoryTree.value)), trips).map(d => ({
		...d,
		alt: cardPhotoMeta[d.photo]?.alt || d.name,
		daysLabel: d.days ? $t('tour.caseList.daysLabel', { n: d.days }) : '',
	})))
// 卡片照片的署名（有署名的才显示）
const cardCredits = computed(() => photoCredits(destCards.value.map(d => cardPhotoMeta[d.photo])))

// ===== 表单（左宽表单卡 + 右价值点），对接 travel/inquiry/create =====
// 旅行风格（8 项，含原"行程类型" Tab 的口径，收编进偏好）
const styleOptions = [
	{ key: 'explore', labelKey: 'tour.customPage.style.explore', fallback: '深度探索' },
	{ key: 'relax', labelKey: 'tour.customPage.style.relax', fallback: '休闲度假' },
	{ key: 'culture', labelKey: 'tour.customPage.style.culture', fallback: '文化艺术' },
	{ key: 'food', labelKey: 'tour.customPage.style.food', fallback: '美食之旅' },
	{ key: 'romantic', labelKey: 'tour.customPage.style.romantic', fallback: '浪漫蜜月' },
	{ key: 'family', labelKey: 'tour.customPage.style.family', fallback: '亲子时光' },
	{ key: 'business', labelKey: 'tour.customPage.style.business', fallback: '商务出行' },
	{ key: 'theme', labelKey: 'tour.customPage.style.theme', fallback: '主题定制' },
]
// 风格/预算/附加标签预计算：$t 依赖 setup 上下文，事件回调中调用会抛
// "Must be called at the top of a setup function"，因此全部在 computed（渲染期）算好
const styleItems = computed(() =>
	styleOptions.map(o => ({ key: o.key, label: tr(o.labelKey, o.fallback) })))

// 预算档位是客户自选的区间（每人），不是报价：从低到高覆盖多数私家团，不替客户预设高预算
const budgets = [
	{ key: 'low', range: 'Under $1,500' },
	{ key: 'standard', range: '$1,500-3,000' },
	{ key: 'high', range: '$3,000-6,000' },
	{ key: 'premium', range: '$6,000+' },
]
const perPerson = computed(() => $t('travel.custom.budgetPerPerson'))
// 胶囊只显示区间（档位语义由组标签"预算范围（每人）"承担），值保留 /人 供 API
const budgetItems = computed(() => budgets.map(b => ({
	key: b.key,
	label: b.range,
	value: `${b.range}${perPerson.value}`,
})))

const addonKeys = ['car', 'translation', 'photography', 'insurance', 'visa', 'meal']
const addonItems = computed(() =>
	addonKeys.map(k => ({ key: k, label: $t(`travel.custom.addonsList.${k}`) })))

// 右列价值点（Evaneos 式信任前置，文案渲染期取，无需进事件回调）
const valuePoints = computed(() => [1, 2, 3].map(i => ({
	no: i,
	title: tr(`tour.customPage.value${i}Title`, ''),
	desc: tr(`tour.customPage.value${i}Desc`, ''),
})))

// 事件回调内不可调用 $t（setup 上下文限制），文案一律预计算
const needEscortFlagText = $t('travel.custom.needEscortFlag')
const msgFillRequired = $t('Please fill in the required fields')
const msgSubmitOk = $t('Submitted successfully, a planner will contact you soon!')

const { gtag } = useGtag()

// 表单字段（邮箱 / 出发日期 / 目的地必填，其余选填；目的地可点上方卡片带入）
const formRef = ref<FormInstance>()
function emptyForm() {
	return {
		email: '',
		startDate: '',
		destination: '',
		people: '',
		budget: '',
		preferences: [] as string[],
		specialRequirements: '',
		needEscort: false,
	}
}
const form = reactive(emptyForm())
const selectedAddons = ref<string[]>([])
// 限定公开的行程和选项。只预填可编辑字段，不添加跟踪参数或个人信息。
const initialQuery = useRoute().query
// ?journey=<行程编号>：从行程页、分享链接进来时带入目的地和一条说明；旧的 ?journey=<英文短地址> 仍然认
const journeyValue = String(initialQuery.journey || '')
const journey = trips.find(t => String(t.id) === journeyValue)
	|| trips.find(t => t.id === LEGACY_TRIP_BY_SLUG[journeyValue])
if (journey) {
	// 标题形如「Yunnan · Kunming, Dali and Lijiang · 8 Days」，第一段是目的地
	const name = String(journey.title || '').split('·')[0].trim()
	form.destination = name
	form.specialRequirements = $t('tour.customPage.journeyBrief', { name, n: journey.days })
}
// ?extras=car,meal：预选附加服务（旧链接兼容）
const journeyExtras = ['car', 'translation', 'photography', 'meal']
const requested = String(initialQuery.extras || '').split(',')
selectedAddons.value = journeyExtras.filter(key => requested.includes(key))

const rules = computed<FormRules>(() => ({
	email: [
		{ required: true, message: $t('travel.custom.v.emailRequired'), trigger: 'blur' },
		{ type: 'email', message: $t('travel.custom.v.emailFormat'), trigger: 'blur' },
	],
	startDate: [{ required: true, message: $t('travel.custom.v.startDateRequired'), trigger: 'change' }],
	destination: [{ required: true, message: $t('travel.custom.v.destinationRequired'), trigger: 'change' }],
	people: [{ pattern: /^[1-9]\d{0,5}$/, message: $t('iw.invalidCount'), trigger: 'blur' }],
}))

const submitting = ref(false)
const submitted = ref(false)
const submittedInquiryId = ref<number | null>(null)

// 点选目的地卡后的填入反馈：目的地输入框金框闪烁
const destFlash = ref(false)
let destFlashTimer: ReturnType<typeof setTimeout> | null = null
function flashDestination() {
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

function selectDestination(name: string) {
	// 再点同一张卡 = 取消选择（卡片选中态与表单值双向同步）
	form.destination = form.destination === name ? '' : name
	document.getElementById('custom-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
	flashDestination()
}

function toggleStyle(label: string) {
	const idx = form.preferences.indexOf(label)
	idx >= 0 ? form.preferences.splice(idx, 1) : form.preferences.push(label)
}

function toggleAddon(key: string) {
	const idx = selectedAddons.value.indexOf(key)
	idx >= 0 ? selectedAddons.value.splice(idx, 1) : selectedAddons.value.push(key)
}

async function submit() {
	if (submitting.value)
		return
	if (!formRef.value)
		return
	await formRef.value.validate(async (valid) => {
		if (!valid) {
			notify(msgFillRequired)
			return
		}
		submitting.value = true
		try {
			// 注意：回调内不可调用 $t（setup 上下文限制），一律用预计算文案
			const addonLabelList = selectedAddons.value
				.map(k => addonItems.value.find(a => a.key === k)?.label || k)
			const result = await $api<number>('travel/inquiry/create', {
				method: 'post',
				body: {
					email: form.email,
					destination: form.destination,
					startDate: form.startDate,
					travelerCount: form.people ? Number(form.people) : undefined,
					budget: form.budget || undefined,
					preferences: JSON.stringify([...form.preferences, ...addonLabelList]),
					specialRequirements: [
						form.specialRequirements,
						form.needEscort ? needEscortFlagText : '',
					].filter(Boolean).join('\n') || undefined,
					needEscort: form.needEscort,
				},
			})
			submittedInquiryId.value = result
			submitted.value = true
			notify(msgSubmitOk, 'success')
			gtag('event', 'generate_lead', { source: 'custom-trip-page' })
		}
		catch {
			// 全局拦截器已弹错误提示（API 规范 §3）
		}
		finally {
			submitting.value = false
		}
	})
}

function resetForm() {
	// 成功页已卸载表单，直接重置数据，也清掉上次的套餐预填和选项。
	Object.assign(form, emptyForm())
	selectedAddons.value = []
	submittedInquiryId.value = null
	submitted.value = false
}

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}

// ===== 目的地横带：自动轮播 + PC 鼠标拖拽 + 两侧箭头导航 =====
// 触屏走原生横滑（pointerType 检查跳过 mouse 以外的指针）；
// 拖拽超阈值后抑制卡片 click，避免拖完误触选卡。
const stripEl = ref<HTMLElement | null>(null)
const canPrev = ref(false)
const canNext = ref(true)
const isDragging = ref(false)
let dragPointerId: number | null = null
let dragStartX = 0
let dragStartScroll = 0
let dragMoved = false

// 自动轮播：悬停 / 拖拽 / 点箭头或触屏点按后暂停；reduced-motion 用户不启动；
// 只在横带进入视口时跑（IntersectionObserver），到达两端反向（ping-pong）。
// 注：已移除 scroll-snap —— 程序化逐帧滚动与吸附互相打架会抖动
const AUTO_SPEED = 0.55 // px/帧，60fps ≈ 33px/s
let autoRafId: number | null = null
let autoDir = 1
// 悬停暂停必须用 ref：模板内联赋值写到渲染上下文，改不到 script 闭包的普通变量
const autoHover = ref(false)
let autoResumeAt = 0
let stripInView = false
let stripObserver: IntersectionObserver | null = null
const reduceMotion = typeof window !== 'undefined'
	&& window.matchMedia('(prefers-reduced-motion: reduce)').matches

function onStripEnter() {
	autoHover.value = true
}

function onStripLeave() {
	autoHover.value = false
}

function pauseAutoAwhile() {
	autoResumeAt = Date.now() + 2500
}

function autoTick() {
	const el = stripEl.value
	if (el && stripInView && !autoHover.value && !isDragging.value && Date.now() >= autoResumeAt) {
		const max = el.scrollWidth - el.clientWidth
		if (max > 8) {
			let next = el.scrollLeft + autoDir * AUTO_SPEED
			if (next >= max) {
				next = max
				autoDir = -1
			}
			else if (next <= 0) {
				next = 0
				autoDir = 1
			}
			el.scrollLeft = next
		}
	}
	autoRafId = requestAnimationFrame(autoTick)
}

function updateStripArrows() {
	const el = stripEl.value
	if (!el)
		return
	canPrev.value = el.scrollLeft > 4
	canNext.value = el.scrollLeft < el.scrollWidth - el.clientWidth - 4
}

function scrollStrip(dir: number) {
	const el = stripEl.value
	if (!el)
		return
	pauseAutoAwhile()
	const card = el.querySelector<HTMLElement>('.plan-strip__card')
	const step = card ? (card.offsetWidth + 16) * 2 : 600
	el.scrollBy({ left: dir * step, behavior: 'smooth' })
}

function onStripPointerDown(e: PointerEvent) {
	// 任何指针按下（含触屏点卡）都先暂停轮播，避免点空/误触
	pauseAutoAwhile()
	// 仅鼠标拖拽；触屏用原生横滑，其他按键（右键）忽略
	if (e.pointerType !== 'mouse' || e.button !== 0)
		return
	const el = stripEl.value
	if (!el)
		return
	dragPointerId = e.pointerId
	dragStartX = e.clientX
	dragStartScroll = el.scrollLeft
	dragMoved = false
	window.addEventListener('pointermove', onStripPointerMove)
	window.addEventListener('pointerup', onStripPointerUp)
	window.addEventListener('pointercancel', onStripPointerUp)
}

function onStripPointerMove(e: PointerEvent) {
	if (dragPointerId !== e.pointerId)
		return
	const el = stripEl.value
	if (!el)
		return
	const dx = e.clientX - dragStartX
	if (!dragMoved && Math.abs(dx) > 6) {
		dragMoved = true
		isDragging.value = true
	}
	if (dragMoved)
		el.scrollLeft = dragStartScroll - dx
}

function onStripPointerUp(e: PointerEvent) {
	if (dragPointerId !== e.pointerId)
		return
	dragPointerId = null
	window.removeEventListener('pointermove', onStripPointerMove)
	window.removeEventListener('pointerup', onStripPointerUp)
	window.removeEventListener('pointercancel', onStripPointerUp)
	// click 在 pointerup 后同步派发，延后复位以免漏拦
	setTimeout(() => {
		dragMoved = false
		isDragging.value = false
	}, 50)
}

function onStripClickCapture(e: MouseEvent) {
	// 拖拽结束后的释放点击不触发选卡
	if (dragMoved) {
		e.preventDefault()
		e.stopPropagation()
	}
}

onMounted(() => {
	// 字体/布局稳定后箭头态才准确：多时机刷新
	nextTick(updateStripArrows)
	requestAnimationFrame(() => requestAnimationFrame(updateStripArrows))
	setTimeout(updateStripArrows, 800)
	stripEl.value?.addEventListener('scroll', updateStripArrows, { passive: true })
	window.addEventListener('resize', updateStripArrows)

	if (!reduceMotion) {
		stripObserver = new IntersectionObserver(([entry]) => {
			stripInView = entry.isIntersecting
		})
		if (stripEl.value)
			stripObserver.observe(stripEl.value)
		autoRafId = requestAnimationFrame(autoTick)
	}
})

onBeforeUnmount(() => {
	stripEl.value?.removeEventListener('scroll', updateStripArrows)
	window.removeEventListener('resize', updateStripArrows)
	window.removeEventListener('pointermove', onStripPointerMove)
	window.removeEventListener('pointerup', onStripPointerUp)
	window.removeEventListener('pointercancel', onStripPointerUp)
	if (autoRafId !== null)
		cancelAnimationFrame(autoRafId)
	stripObserver?.disconnect()
})
</script>

<template>
	<section id="custom-form" class="plan-form">
		<!-- 白底区：区块头 + 目的地照片横带 -->
		<div class="plan-form__inner site-container">
			<!-- 提交成功态 -->
			<div v-if="submitted" class="plan-form__success">
				<div class="plan-form__success-icon">
					✓
				</div>
				<h2 class="plan-form__success-title">
					{{ $t('travel.custom.successTitle') }}
				</h2>
				<p class="plan-form__success-desc">
					{{ $t('travel.custom.successDesc1') }}<br>
					{{ $t('travel.custom.successDesc2') }}
				</p>
				<div class="plan-form__success-actions">
					<NuxtLink
						v-if="submittedInquiryId"
						:to="$path('/user/my-travel?tab=travel')"
						class="plan-form__success-btn plan-form__success-btn--primary"
					>
						{{ $t('travel.custom.viewMyRequest') }}
					</NuxtLink>
					<button
						type="button"
						class="plan-form__success-btn plan-form__success-btn--secondary"
						@click="resetForm"
					>
						{{ $t('travel.custom.submitAnother') }}
					</button>
				</div>
			</div>

			<template v-else>
				<!-- 区块头（中性灰 eyebrow：金色只留给 CTA 与选中态） -->
				<header class="plan-form__header">
					<div class="plan-form__eyebrow">
						PLAN YOUR TRIP
					</div>
					<h2 class="plan-form__title">
						{{ tr('tour.customPage.stripTitle', '去哪儿灵感') }}
					</h2>
					<p class="plan-form__lead">
						{{ tr('tour.customPage.coreLead', '点击目的地卡快速带入，只需填写 3 项即可提交') }}
					</p>
				</header>

				<!-- 第一步：目的地照片横带（点选带入下方表单） -->
				<div class="plan-strip__wrap">
					<div
						ref="stripEl"
						class="plan-strip"
						:class="{ 'plan-strip--dragging': isDragging }"
						@pointerdown="onStripPointerDown"
						@pointermove="onStripPointerMove"
						@pointerup="onStripPointerUp"
						@pointercancel="onStripPointerUp"
						@pointerenter="onStripEnter"
						@pointerleave="onStripLeave"
						@click.capture="onStripClickCapture"
					>
						<article
							v-for="dest in destCards"
							:key="dest.id"
							class="plan-strip__card"
							:class="{ 'plan-strip__card--on': form.destination === dest.name }"
							:aria-pressed="form.destination === dest.name"
							@click="selectDestination(dest.name)"
						>
							<div class="plan-strip__visual">
								<TripPhoto
									v-if="dest.photo"
									:src="dest.photo"
									:alt="dest.alt || dest.name"
									class="plan-strip__image"
									:width="528"
									:height="300"
									sizes="264px"
								/>
								<span v-if="dest.daysLabel" class="plan-strip__days">{{ dest.daysLabel }}</span>
							</div>
							<div class="plan-strip__body">
								<div class="plan-strip__name">
									{{ dest.name }}
								</div>
								<p v-if="dest.description" class="plan-strip__desc">
									{{ dest.description }}
								</p>
								<!-- 预算是示例行程的估算起价（原文带 Est.）；没有示例行程的目的地不显示价格 -->
								<div v-if="dest.budget" class="plan-strip__price">
									{{ dest.budget }}
								</div>
							</div>
							<span class="plan-strip__check" aria-hidden="true">✓</span>
						</article>
					</div>

					<!-- PC 端箭头导航（≤1024px 隐藏，触屏走原生横滑） -->
					<button
						type="button"
						class="plan-strip__nav plan-strip__nav--prev"
						:disabled="!canPrev"
						:aria-label="tr('tour.customPage.stripPrev', '向前浏览目的地')"
						@click="scrollStrip(-1)"
					>
						<Icon name="icon:left" class="plan-strip__nav-icon" />
					</button>
					<button
						type="button"
						class="plan-strip__nav plan-strip__nav--next"
						:disabled="!canNext"
						:aria-label="tr('tour.customPage.stripNext', '向后浏览目的地')"
						@click="scrollStrip(1)"
					>
						<Icon name="icon:right" class="plan-strip__nav-icon" />
					</button>
				</div>
				<p class="plan-strip__hint">
					{{ tr('tour.customPage.stripHint', '自动轮播 · 悬停暂停 · 点选卡片填入表单') }}
				</p>
				<p v-if="cardCredits.length" class="plan-strip__credits">
					{{ $t('tour.caseDetail.photoCredits') }}: {{ cardCredits.map(c => c.name).join(', ') }}
				</p>
			</template>
		</div>

		<!-- 表单卡和服务说明共用页面底色 -->
		<div v-if="!submitted" class="plan-form__zone">
			<div class="plan-form__grid site-container">
				<!-- 左：表单卡（转化主路径，7/12 宽） -->
				<el-form
					ref="formRef"
					:model="form"
					:rules="rules"
					label-position="top"
					class="plan-form__card"
					@submit.prevent="submit"
				>
					<h3 class="plan-form__card-title">
						{{ tr('tour.customPage.cardTitle', '说说你的行程') }}
					</h3>
					<p class="plan-form__card-sub">
						{{ tr('tour.customPage.cardSub', '提交后规划师 24 小时内联系您') }}
					</p>

					<el-form-item
						:label="$t('travel.custom.destPref')"
						prop="destination"
						:class="{ 'plan-form__item--flash': destFlash }"
					>
						<el-input
							v-model="form.destination"
							:placeholder="tr('tour.customPage.destPlaceholder', '点击上方卡片或直接输入')"
						/>
					</el-form-item>

					<div class="plan-form__row">
						<el-form-item :label="$t('travel.custom.startDate')" prop="startDate">
							<IwDatePicker v-model="form.startDate" :placeholder="$t('travel.custom.startDatePlaceholder')" />
						</el-form-item>
						<el-form-item :label="$t('travel.custom.travelerCount')" prop="people">
							<el-input
								v-model.trim="form.people"
								inputmode="numeric"
								:placeholder="tr('tour.customPage.peoplePh', '如：3')"
							/>
						</el-form-item>
					</div>

					<el-form-item :label="$t('travel.custom.email')" prop="email">
						<el-input v-model="form.email" :placeholder="$t('travel.custom.emailPlaceholder')" />
					</el-form-item>

					<div class="plan-form__group">
						<span class="plan-form__group-label">{{ tr('tour.customPage.budgetEach', '预算范围（每人）') }}</span>
						<div class="plan-form__pills">
							<button
								v-for="item in budgetItems"
								:key="item.key"
								type="button"
								class="iw-choice plan-form__pill"
								:class="{ 'plan-form__pill--on': form.budget === item.value }"
								:aria-pressed="form.budget === item.value"
								@click="form.budget = form.budget === item.value ? '' : item.value"
							>
								{{ item.label }}
							</button>
						</div>
					</div>

					<div class="plan-form__group">
						<span class="plan-form__group-label">{{ tr('tour.customPage.styleLabel', '旅行风格') }}</span>
						<div class="plan-form__pills">
							<button
								v-for="item in styleItems"
								:key="item.key"
								type="button"
								class="iw-choice plan-form__pill"
								:class="{ 'plan-form__pill--on': form.preferences.includes(item.label) }"
								:aria-pressed="form.preferences.includes(item.label)"
								@click="toggleStyle(item.label)"
							>
								{{ item.label }}
							</button>
						</div>
					</div>

					<div class="plan-form__group">
						<span class="plan-form__group-label">{{ $t('travel.custom.addons') }}</span>
						<div class="plan-form__pills">
							<button
								v-for="item in addonItems"
								:key="item.key"
								type="button"
								class="iw-choice plan-form__pill"
								:class="{ 'plan-form__pill--on': selectedAddons.includes(item.key) }"
								:aria-pressed="selectedAddons.includes(item.key)"
								@click="toggleAddon(item.key)"
							>
								{{ item.label }}
							</button>
						</div>
					</div>

					<el-form-item :label="tr('tour.customPage.briefLabel', '个性化简述')">
						<el-input
							v-model="form.specialRequirements"
							type="textarea"
							:rows="3"
							:placeholder="tr('tour.customPage.briefPh', '用一句话描述您理想中的旅程：和谁同行、想体验什么、有什么特别期待…')"
						/>
					</el-form-item>

					<label class="plan-form__escort">
						<input v-model="form.needEscort" type="checkbox">
						{{ $t('travel.custom.needEscort') }}
					</label>

					<IwPrivacyNote />
					<IwButton class="plan-form__submit" type="submit" :loading="submitting" arrow>
						{{ submitting ? $t('travel.custom.submitting') : $t('iw.submit') }}
					</IwButton>
					<p class="plan-form__trust">
						<span>✓ {{ $t('travel.custom.freeConsult') }}</span>
						<span>✓ {{ $t('travel.custom.privateParty') }}</span>
						<span>✓ {{ $t('travel.custom.yourDates') }}</span>
					</p>
				</el-form>

				<!-- 右：价值点 + 规划师承诺（5/12 宽，PC 跟随滚动吸附） -->
				<aside class="plan-form__aside">
					<h2 class="plan-form__aside-title">
						{{ tr('tour.customPage.planTitle', '三步，定制你的专属旅程') }}
					</h2>
					<p class="plan-form__aside-lead">
						{{ tr('tour.customPage.asideLead', '免费提交需求，剩下的事交给规划师') }}
					</p>

					<div class="plan-form__values">
						<div v-for="v in valuePoints" :key="v.no" class="plan-form__value">
							<span class="plan-form__value-no">{{ v.no }}</span>
							<div>
								<h3 class="plan-form__value-title">
									{{ v.title }}
								</h3>
								<p class="plan-form__value-desc">
									{{ v.desc }}
								</p>
							</div>
						</div>
					</div>

					<div class="plan-form__promise">
						<Icon name="icon:user" class="plan-form__promise-icon" />
						<p class="plan-form__promise-text">
							{{ tr('tour.customPage.plannerNote', '提交需求后 24 小时内，为您匹配最合适的资深规划师（平均 8 年经验 · 1 对 1 服务）') }}
						</p>
					</div>
				</aside>
			</div>
		</div>
	</section>
</template>

<style lang="scss">
@import url('./CustomPlanZone.scss');
</style>
