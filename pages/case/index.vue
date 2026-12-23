<script setup lang="ts">
import type { CaseShareVO } from '~/composables/useCaseShareApi'
import type { GuideCategory } from '~/composables/useGuideApi'
import { findCategoryPath, flattenCategories, useGuideCategories } from '~/composables/useGuideApi'

defineOptions({ name: 'TripList' })
definePageMeta({
	layout: 'travel',
	title: 'Trip Ideas',
})

// SEO
const route = useRoute()
const router = useRouter()
const { domain } = useRuntimeConfig().public
const [{ data, pending, error, refresh }, { data: categoryTree }] = await Promise.all([useTripDirectory(), useGuideCategories()])
const caseList = computed<CaseShareVO[]>(() => data.value || [])

// 按分类筛选：导航菜单和攻略页用 ?categoryId= 链过来（分类名称来自后台分类树）。
// 链过来的一般是子分类（目的地、看点），所以要沿分类树往子级里找
const categories = computed<GuideCategory[]>(() => flattenCategories(categoryTree.value))
const selectedCategoryId = computed(() => {
	const n = Number(route.query.categoryId)
	return Number.isInteger(n) && n > 0 ? n : 0
})
const selectedCategory = computed(() => findCategoryPath(categories.value, selectedCategoryId.value).at(-1) || null)

useSEO({
	routeKey: 'caseList',
	get noIndex() {
		return !caseList.value.length
	},
	get title() {
		return selectedCategory.value ? `${selectedCategory.value.name} - Trip Ideas` : undefined
	},
	get description() {
		return selectedCategory.value
			? `Sample itineraries for ${selectedCategory.value.name}, planned as private trips by the iswink planning team.`
			: undefined
	},
	get breadcrumbs() {
		return [
			{ name: 'Home', url: domain },
			{ name: 'Trip Ideas', url: `${domain}/en/case` },
			...(selectedCategory.value ? [{ name: selectedCategory.value.name, url: `${domain}${route.path}?categoryId=${selectedCategory.value.id}` }] : []),
		]
	},
})

// 埋点
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'case-list' })

// ===== 数据源：promotion/case-share 公开分页 =====
// 行程列表是页面主体内容，必须服务端渲染（SEO 规范 §1.2），否则搜索引擎读到的是空列表
// 和顶部导航共用同一份请求。接口故障与有效列表中无匹配项分开呈现。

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

// 筛选 + 排序（computed 实现；分类 × 定制类型 × 场景，数据源为接口统一列表）
const filteredAndSortedCases = computed<any[]>(() => {
	let list = caseList.value
	// 按分类：只看后台归属到该分类的行程
	if (selectedCategoryId.value) {
		list = list.filter(c => (c.categoryIds || []).includes(selectedCategoryId.value))
	}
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

// 所有筛选项在服务端与客户端使用同一组翻译。
const { t } = useI18n()
function labels(items: { key: string, labelKey: string }[]) {
	return items.map(({ key, labelKey }) => ({ key, label: t(labelKey) }))
}

function reset() {
	activeService.value = 'all'
	activeFilter.value = 'all'
	activeSort.value = 'latest'
	// 「查看全部」同时去掉地址里的分类
	if (selectedCategoryId.value)
		router.replace({ query: {} })
}

// 数据横幅：后台「站点数字」里已开启的数字；没有配置时不显示这一行（评价数、满意度这类未经核实的占位数字不上线）
const stats = await useSiteStats()
</script>

<template>
	<div class="trip-list">
		<IwPageIntro :label="$t('tour.caseList.eyebrow')" :title="$t('tour.caseList.heroTitle')" :lead="$t('tour.caseList.heroSub')">
			<p class="note">
				{{ $t('tour.caseList.sampleNote') }}
			</p>
		</IwPageIntro>
		<ul v-if="stats.length" class="stats iw-container">
			<li v-for="stat in stats" :key="stat.label">
				<strong>{{ stat.value }}</strong> {{ stat.label }}
			</li>
		</ul>
		<IwSection v-if="featuredCases.length" :title="$t('tour.caseList.featuredHeading')" :intro="$t('tour.caseList.featuredSub')">
			<div class="routes">
				<TripCard v-for="item in featuredCases" :key="item.id" :item="item" />
			</div>
		</IwSection>
		<IwSection :title="selectedCategory ? selectedCategory.name : $t('tour.caseList.allHeading')" tone="sand" :intro="selectedCategory?.description || undefined">
			<p v-if="selectedCategory" class="note category-note">
				{{ $t('tour.caseList.categoryHint', { name: selectedCategory.name }) }}
				<NuxtLink :to="$path('/case')" class="iw-link">
					{{ $t('tour.caseList.categoryAll') }}
				</NuxtLink>
			</p>
			<div v-if="caseList.length" class="filters">
				<IwChoices v-model="activeService" tabs :label="$t('tour.caseList.serviceGroupLabel')" :items="labels(serviceTabs)" />
				<IwChoices v-model="activeFilter" :label="$t('tour.caseList.sceneGroupLabel')" :items="labels(filterTabs)" />
				<label>
					{{ $t('tour.caseList.sortLabel') }}
					<select v-model="activeSort" class="iw-input">
						<option v-for="tab in sortTabs" :key="tab.key" :value="tab.key">{{ $t(tab.labelKey) }}</option>
					</select>
				</label>
			</div>
			<IwLoadState v-if="pending || error" :pending="pending" :error="!!error" @retry="refresh()" />
			<div v-else-if="filteredAndSortedCases.length" class="routes">
				<TripCard v-for="item in filteredAndSortedCases" :key="item.id" :item="item" />
			</div>
			<IwNotice v-else :message="$t(caseList.length ? 'tour.caseList.emptyHint' : 'iw.noTrips')">
				<IwButton v-if="caseList.length" variant="link" @click="reset">
					{{ $t('iw.reset') }}
				</IwButton>
				<IwButton v-else :to="$path('/custom')" variant="link" arrow>
					{{ $t('iw.tours.action') }}
				</IwButton>
			</IwNotice>
		</IwSection>
		<IwSection :title="$t('tour.caseList.plannerNotes')">
			<p class="iw-lead">
				{{ $t('tour.caseList.plannerQuote') }}
			</p>
			<p class="note">
				{{ $t('tour.caseList.plannerSignature') }}
			</p>
		</IwSection>
		<IwSection tone="mist" :title="$t('tour.caseList.bottomCtaTitle')" :intro="$t('tour.caseList.bottomCtaDesc')">
			<div class="actions">
				<IwButton :to="$path('/custom')" arrow>
					{{ $t('iw.tours.action') }}
				</IwButton>
				<IwButton :to="$path('/companion')" variant="outline">
					{{ $t('iw.hosts.tab') }}
				</IwButton>
				<IwButton :to="$path('/full')" variant="outline">
					{{ $t('iw.full') }}
				</IwButton>
				<IwButton :to="$path('/articles')" variant="outline">
					{{ $t('iw.journal.all') }}
				</IwButton>
			</div>
		</IwSection>
	</div>
</template>

<style scoped>
.note { font-size: var(--iw-small); color: var(--iw-muted); margin-top: 12px; max-width: 74ch; }
.category-note { margin: 0 0 12px; }
.stats, .actions, .filters, label { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); text-align: center; padding: var(--iw-padding) 0; border-bottom: 1px solid var(--iw-border); font-size: var(--iw-small); }
.stats strong { color: var(--iw-brand); font-size: var(--iw-title); margin-right: 8px; }
.routes { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: var(--iw-space-10) var(--iw-gutter); }
.filters { margin-bottom: var(--iw-padding); gap: 20px 16px; justify-content: space-between; }
.tabs { width: 100%; }
label { font-size: var(--iw-small); }
select.iw-input { width: auto; font-size: var(--iw-small); }
.iw-lead { max-width: 68ch; }
@media (max-width: 1024px) {
	.routes { grid-template-columns: repeat(2,minmax(0,1fr)); }
	.stats strong { display: block; margin-right: 0; }
}
@media (max-width: 720px) {
	.routes { grid-template-columns: minmax(0,1fr); }
	.stats { align-items: start; font-size: var(--iw-caption); }
	.actions > * { width: 100%; }
}
</style>
