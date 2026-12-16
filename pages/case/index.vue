<script setup lang="ts">
definePageMeta({
	layout: 'travel',
	title: 'Trip Ideas',
})

// SEO
const route = useRoute()
const { domain } = useRuntimeConfig().public
useSEO({
	routeKey: 'caseList',
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Trip Ideas', url: `${domain}${route.path}` },
	],
})

// 埋点
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'case-list' })

// ===== 数据源：promotion/case-share 公开分页 =====
// 行程列表是页面主体内容，必须服务端渲染（SEO 规范 §1.2），否则搜索引擎读到的是空列表
// 行程库全站共用一份请求（见 useTripApi），和顶部导航菜单同源；接口异常时为空数组，页面显示空态
const caseList = ref<any[]>(await useAllTrips())

// 精选：接口 topHome 优先，不足 3 个补最新
const featuredCases = computed(() => {
	if (!caseList.value.length)
		return []
	const top = caseList.value.filter(c => c.topHome)
	return (top.length ? top : [...caseList.value].sort((a, b) => b.id - a.id)).slice(0, 3)
})

// ===== 筛选 + 排序状态 =====
// 一级筛选：定制类型（仅行程 / 仅陪侍 / 全套尊享），二级筛选：出行场景
const activeService = ref<string>('all')
const activeFilter = ref<string>('all')
const activeSort = ref<string>('latest')

const serviceTabs = [
	{ key: 'all', labelKey: 'tour.caseList.filterAll' },
	{ key: 'trip', labelKey: 'tour.caseList.serviceTrip' },
	{ key: 'assistant', labelKey: 'tour.caseList.serviceAssistant' },
	{ key: 'full', labelKey: 'tour.caseList.serviceFull' },
]

const filterTabs = [
	{ key: 'all', labelKey: 'tour.caseList.filterAll' },
	{ key: 'business', labelKey: 'tour.caseList.filterBusiness' },
	{ key: 'family', labelKey: 'tour.caseList.filterFamily' },
	{ key: 'romantic', labelKey: 'tour.caseList.filterRomantic' },
	{ key: 'culture', labelKey: 'tour.caseList.filterCulture' },
	{ key: 'special', labelKey: 'tour.caseList.filterSpecial' },
	{ key: 'team', labelKey: 'tour.caseList.filterTeam' },
]

const sortTabs = [
	{ key: 'latest', labelKey: 'tour.caseList.sortLatest' },
	{ key: 'daysAsc', labelKey: 'tour.caseList.sortDaysAsc' },
	{ key: 'daysDesc', labelKey: 'tour.caseList.sortDaysDesc' },
]

// 筛选 + 排序（computed 实现；定制类型 × 场景双条件，数据源为接口统一列表）
const filteredAndSortedCases = computed<any[]>(() => {
	let list = caseList.value
	// 一级筛选：定制类型
	if (activeService.value !== 'all') {
		list = list.filter(c => c.serviceType === activeService.value)
	}
	// 二级筛选：出行场景
	if (activeFilter.value !== 'all') {
		list = list.filter(c => c.type === activeFilter.value)
	}
	// 排序（拷贝避免影响源数组）
	const sorted = [...list]
	switch (activeSort.value) {
		case 'daysAsc':
			sorted.sort((a, b) => a.days - b.days)
			break
		case 'daysDesc':
			sorted.sort((a, b) => b.days - a.days)
			break
		case 'latest':
		default:
			// 按 id 倒序（id 越大越新）
			sorted.sort((a, b) => b.id - a.id)
			break
	}
	return sorted
})

// 精选卡的分类行（场景 · 定制类型），与筛选项同一套文案（英文站不出现硬编码中文）
const typeKeyMap: Record<string, string> = {
	business: 'tour.caseList.filterBusiness',
	family: 'tour.caseList.filterFamily',
	romantic: 'tour.caseList.filterRomantic',
	culture: 'tour.caseList.filterCulture',
	special: 'tour.caseList.filterSpecial',
	team: 'tour.caseList.filterTeam',
}

const serviceKeyMap: Record<string, string> = {
	trip: 'tour.caseList.serviceTrip',
	assistant: 'tour.caseList.serviceAssistant',
	full: 'tour.caseList.serviceFull',
}

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}

function kindLabel(c: any) {
	const type = c.type ? tr(typeKeyMap[c.type], '') : ''
	const service = c.serviceType ? tr(serviceKeyMap[c.serviceType], '') : ''
	return [type, service].filter(Boolean).join(' · ')
}

// 数据横幅：只展示核实过的数字；评价数、满意度这类未经核实的占位数字不上线
const stats = [
	{ num: '10+', labelKey: 'tour.caseList.statsYears' },
	{ num: '500+', labelKey: 'tour.caseList.statsAgencies' },
	{ num: '200+', labelKey: 'tour.caseList.statsCities' },
]

// 标题形如「Yunnan · Kunming, Dali and Lijiang · 8 Days」，第一段是目的地（无封面时的占位文字）
function destinationName(title: string) {
	return String(title || '').split('·')[0].trim() || String(title || '')
}
</script>

<template>
	<div class="case-list-page">
		<!-- ① Hero + 数据横幅 -->
		<section class="case-list-hero">
			<div class="case-list-hero__bg"></div>
			<div class="case-list-hero__inner">
				<span class="case-list-hero__eyebrow">{{ $t('tour.caseList.eyebrow') }}</span>
				<h1 class="case-list-hero__title">
					{{ tr('tour.caseList.heroTitle', 'Trip Ideas & Sample Itineraries') }}
				</h1>
				<p class="case-list-hero__subtitle">
					{{ tr('tour.caseList.heroSub', 'Day-by-day routes from our planners') }}
				</p>
				<!-- 示例行程口径：没有关联真实订单的行程一律按示例展示，不写成客户故事 -->
				<p class="case-list-hero__note">
					{{ tr('tour.caseList.sampleNote', '') }}
				</p>
			</div>
			<div class="case-list-stats">
				<div class="case-list-stats__inner">
					<div v-for="s in stats" :key="s.labelKey" class="case-list-stats__item">
						<span class="case-list-stats__num">{{ s.num }}</span>
						<span class="case-list-stats__label">{{ tr(s.labelKey, '') }}</span>
					</div>
				</div>
			</div>
		</section>

		<!-- ② 精选行程（左图右文大卡片） -->
		<section class="case-list-featured">
			<div class="case-list-featured__inner">
				<h2 class="case-list-featured__heading">
					{{ tr('tour.caseList.featuredHeading', 'Featured Routes') }}
				</h2>
				<p class="case-list-featured__sub">
					{{ tr('tour.caseList.featuredSub', 'Routes our planners know best, planned day by day') }}
				</p>

				<NuxtLink
					v-for="c in featuredCases"
					:key="c.id"
					:to="$path(`/case/${c.id}`)"
					class="case-list-featured__card"
				>
					<!-- 左：封面照片 -->
					<div class="case-list-featured__media">
						<TripPhoto
							v-if="c.picUrl"
							:src="c.picUrl"
							:alt="c.title"
							class="case-list-featured__image"
							:width="960"
							:height="720"
							sizes="(max-width: 1024px) 100vw, 45vw"
						/>
						<span v-else class="case-list-featured__media-name">{{ destinationName(c.title) }}</span>
						<span class="case-list-featured__media-tag">
							{{ c.orderId > 0 ? $t('tour.caseDetail.verifiedOrder') : $t('tour.caseList.sampleBadge') }}
						</span>
					</div>
					<!-- 右：标题 + 概览 + 快速信息 -->
					<div class="case-list-featured__body">
						<p v-if="kindLabel(c)" class="case-list-featured__kind">
							{{ kindLabel(c) }}
						</p>
						<h3 class="case-list-featured__title">
							{{ c.title }}
						</h3>
						<p class="case-list-featured__overview">
							{{ c.introduction }}
						</p>
						<ul class="case-list-featured__meta">
							<li v-if="c.days">
								{{ $t('tour.caseList.daysLabel', { n: c.days }) }}
							</li>
							<li v-if="c.people">
								{{ c.people }}
							</li>
							<li v-if="c.budget" class="case-list-featured__budget">
								{{ c.budget }}
							</li>
						</ul>
						<div class="case-list-featured__footer">
							<!-- 客户署名和日期只给关联了真实订单的行程展示 -->
							<span v-if="c.orderId > 0" class="case-list-featured__verified">
								<strong>✓</strong> {{ c.author }} · {{ c.date }}
							</span>
							<span class="case-list-featured__link">
								{{ tr('tour.caseList.viewStory', 'View Itinerary') }} →
							</span>
						</div>
					</div>
				</NuxtLink>
			</div>
		</section>

		<!-- ③ 全部行程列表（筛选+排序） -->
		<section class="case-list-all">
			<div class="case-list-all__inner">
				<h2 class="case-list-all__heading">
					{{ tr('tour.caseList.allHeading', 'All Itineraries') }}
				</h2>

				<!-- 工具栏：定制类型（一级）+ 场景（二级）+ 排序 -->
				<div class="case-list-all__toolbar">
					<div class="case-list-all__filter-group">
						<span class="case-list-all__group-label">{{ tr('tour.caseList.serviceGroupLabel', 'Service Type') }}</span>
						<div class="case-list-all__filters case-list-all__filters--service">
							<button
								v-for="tab in serviceTabs"
								:key="tab.key"
								class="case-list-all__filter"
								:class="{ 'case-list-all__filter--active': activeService === tab.key }"
								@click="activeService = tab.key"
							>
								{{ tr(tab.labelKey, tab.key) }}
							</button>
						</div>
					</div>
					<div class="case-list-all__filter-group">
						<span class="case-list-all__group-label">{{ tr('tour.caseList.sceneGroupLabel', 'Travel Scene') }}</span>
						<div class="case-list-all__filters">
							<button
								v-for="tab in filterTabs"
								:key="tab.key"
								class="case-list-all__filter"
								:class="{ 'case-list-all__filter--active': activeFilter === tab.key }"
								@click="activeFilter = tab.key"
							>
								{{ tr(tab.labelKey, tab.key) }}
							</button>
						</div>
					</div>
					<div class="case-list-all__sorts">
						<span class="case-list-all__sort-label">{{ tr('tour.caseList.sortLabel', 'Sort') }}</span>
						<button
							v-for="s in sortTabs"
							:key="s.key"
							class="case-list-all__sort"
							:class="{ 'case-list-all__sort--active': activeSort === s.key }"
							@click="activeSort = s.key"
						>
							{{ tr(s.labelKey, s.key) }}
						</button>
					</div>
				</div>

				<!-- 卡片网格 -->
				<div v-if="filteredAndSortedCases.length" class="case-list-all__grid">
					<TripCard v-for="c in filteredAndSortedCases" :key="c.id" :item="c" />
				</div>
				<div v-else class="case-list-all__empty">
					{{ tr('tour.caseList.emptyHint', 'No itineraries match this filter yet') }}
				</div>
			</div>
		</section>

		<!-- ④ 这些示例行程怎么用 -->
		<section class="case-list-planner">
			<div class="case-list-planner__inner">
				<h2 class="case-list-planner__heading">
					{{ tr('tour.caseList.plannerNotes', 'How These Sample Itineraries Work') }}
				</h2>
				<div class="case-list-planner__card">
					<div class="case-list-planner__planner">
						<div class="case-list-planner__avatar">
							i
						</div>
						<div class="case-list-planner__planner-info">
							<p class="case-list-planner__planner-name">
								{{ tr('tour.caseList.plannerName', 'iswink Planning Team') }}
							</p>
							<p class="case-list-planner__planner-meta">
								{{ tr('tour.caseList.plannerMeta', 'Senior itinerary planners') }}
							</p>
						</div>
					</div>
					<!-- 规划团队的工作方式说明，不编造客户个案 -->
					<p class="case-list-planner__text">
						{{ tr('tour.caseList.plannerQuote', '') }}
					</p>
					<p class="case-list-planner__signature">
						— {{ tr('tour.caseList.plannerSignature', 'iswink Planning Team') }}
					</p>
				</div>
			</div>
		</section>

		<!-- ⑤ 底部CTA -->
		<section class="case-list-cta">
			<div class="case-list-cta__inner">
				<h2 class="case-list-cta__title">
					{{ tr('tour.caseList.bottomCtaTitle', 'Start From One of These Routes') }}
				</h2>
				<p class="case-list-cta__desc">
					{{ tr('tour.caseList.bottomCtaDesc', '') }}
				</p>
				<div class="case-list-cta__btns">
					<NuxtLink :to="$path('/full')" class="case-list-cta__btn">
						{{ tr('tour.ctaNav.full', 'Full Service') }}
					</NuxtLink>
					<NuxtLink :to="$path('/custom')" class="case-list-cta__btn case-list-cta__btn--ghost">
						{{ tr('tour.ctaNav.trip', 'Custom Trip') }}
					</NuxtLink>
					<NuxtLink :to="$path('/companion')" class="case-list-cta__btn case-list-cta__btn--ghost">
						{{ tr('tour.ctaNav.assistant', 'Companion Service') }}
					</NuxtLink>
				</div>
				<!-- 「权威媒体推荐」一栏是设计阶段的占位内容，没有真实的媒体合作，不能对外展示；
				日后有真实报道再接真实媒体信息 -->
			</div>
		</section>
	</div>
</template>

<style lang="scss" scoped>
@import url('./case-list.scss');
</style>
