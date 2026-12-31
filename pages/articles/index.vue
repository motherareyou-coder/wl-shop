<script setup lang="ts">
import type { GuideCategory } from '~/composables/useGuideApi'
import { categoryWithDescendants, findCategoryPath, flattenCategories, useGuideCategories, useGuidePage } from '~/composables/useGuideApi'

defineOptions({ name: 'GuideList' })
definePageMeta({ layout: 'travel', title: 'Travel Guides' })

const route = useRoute()
const router = useRouter()
const { domain } = useRuntimeConfig().public
const { t } = useI18n()

// 埋点
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'guide-list' })

// ===== 数据：旅行攻略（promotion/mall-article）=====
// 攻略列表是页面主体内容，必须服务端渲染（SEO 规范 §1.2）。分类树与导航菜单共用同一个请求
const [{ data: categoryTree, error: categoryError, refresh: reloadCategories }, { guides, error, pending, refresh }, trips, cities] = await Promise.all([
	useGuideCategories(),
	useGuidePage(),
	useAllTrips(),
	useDestinations(),
])
const categories = computed<GuideCategory[]>(() => flattenCategories(categoryTree.value))

// 选中分类来自地址 ?categoryId=（导航菜单就是这样链过来的），可以是一级或二级分类
const selectedId = computed(() => {
	const n = Number(route.query.categoryId)
	return Number.isInteger(n) && n > 0 ? n : 0
})
const selectedPath = computed(() => findCategoryPath(categories.value, selectedId.value))
const activeGroup = computed(() => selectedPath.value[0] || null)
const selectedName = computed(() => selectedPath.value[selectedPath.value.length - 1]?.name || '')

// 一级标签：全部 + 各一级分类
const groupTabs = computed(() => [
	{ id: 0, name: t('tour.guideList.filterAll') },
	...categories.value.map(c => ({ id: c.id, name: c.name })),
])

// 二级标签：当前一级分类下的「全部」+ 各子分类（一级分类没有子分类时不显示）
const childTabs = computed(() => {
	const group = activeGroup.value
	if (!group || !group.children.length)
		return []
	return [
		{ id: group.id, name: t('tour.guideList.allInGroup', { name: group.name }) },
		...group.children.map(c => ({ id: c.id, name: c.name })),
	]
})

// 选了一级分类时，挂在它各个子分类下的攻略一起算
const categoryIds = computed(() => new Set(categoryWithDescendants(selectedPath.value.at(-1) || null)))
const matches = computed(() => {
	if (!selectedId.value)
		return guides.value
	return guides.value.filter(g => categoryIds.value.has(g.categoryId))
})

// 行程栏：选了分类时只放归属到该分类的行程（导航点进来的分类可以只有行程、没有攻略，这里不再是死胡同）；
// trips 是 useAllTrips 返回的普通数组
const relatedTrips = computed(() => {
	const relevant = trips.filter(trip => [...trip.categoryIds, ...trip.destinationIds || []].some(id => categoryIds.value.has(id)))
	return relevant.slice(0, 4)
})

const pageSize = 30
const page = computed(() => route.query.page === undefined ? 1 : parseRouteId(route.query.page) || 0)
const pageCount = computed(() => Math.max(1, Math.ceil(matches.value.length / pageSize)))
const invalid = computed(() => {
	if (Array.isArray(route.query.page) || !page.value || page.value > pageCount.value || (route.query.page !== undefined && String(page.value) !== route.query.page))
		return true
	if (route.query.categoryId === undefined)
		return false
	return Array.isArray(route.query.categoryId) || !selectedId.value || (!matches.value.length && !relatedTrips.value.length)
})
const visibleGuides = computed(() => invalid.value ? [] : matches.value.slice((page.value - 1) * pageSize, page.value * pageSize))
function pageLink(number: number) {
	return { path: route.path, query: { ...route.query, page: number > 1 ? String(number) : undefined } }
}

function selectCategory(key: string) {
	const id = Number(key)
	router.push({ query: id ? { categoryId: String(id) } : {}, hash: route.hash })
}

// SEO：按分类筛选的页面带上分类名；分类下还没有已发布攻略时不收录（不给搜索引擎一个空页面）
const city = computed(() => cities.find(c => selectedPath.value.some(item => item.id === c.id)))
const isFiltered = computed(() => selectedId.value > 0 && Boolean(selectedName.value))
const groups = computed(() => groupTabs.value.map(tab => ({ key: String(tab.id), label: tab.name })))
const topics = computed(() => childTabs.value.map(tab => ({ key: String(tab.id), label: tab.name })))
const topicItems = computed(() => topics.value.map(topic => ({ value: topic.key, label: topic.label })))

const unavailable = computed(() => !!error.value || (!!selectedId.value && !!categoryError.value))
useDirectoryStatus(unavailable.value, invalid.value)
useSEO({
	routeKey: 'articleList',
	get title() {
		const base = isFiltered.value ? `${selectedName.value} - China Travel Guides` : t('seo.articleList.title')
		return page.value > 1 ? `${base} · ${t('iw.member.pageLabel', { page: page.value })}` : base
	},
	get description() {
		return isFiltered.value ? `China travel guides about ${selectedName.value}, written by the wink planning team.` : undefined
	},
	get noIndex() {
		return unavailable.value || invalid.value || selectedId.value > 0 || !visibleGuides.value.some(guide => guide.indexable)
	},
	get breadcrumbs() {
		return [
			{ name: 'Home', url: domain },
			{ name: 'Travel Guides', url: `${domain}/en/articles` },
			...(isFiltered.value ? [{ name: selectedName.value, url: `${domain}${route.path}?categoryId=${selectedId.value}` }] : []),
		]
	},
})
</script>

<template>
	<div class="itinerary j-page">
		<IwBreadcrumb class="j-crumbs" :items="[{ label: t('explore.tips') }]" />
		<div class="j-top">
			<div>
				<h1 class="j-title">
					{{ t('explore.guideTitle') }} <em>{{ t('explore.guideAccent') }}</em>
				</h1>
				<p class="j-lead">
					{{ t('explore.guideLead') }}
				</p>
			</div>
			<NuxtLink class="link" :to="$path('/destinations')">
				{{ t('explore.allDestinations') }} <IwIcon name="right" />
			</NuxtLink>
		</div>
		<section :aria-label="t('iw.journal.all')">
			<IwNotice v-if="categoryError" kind="error" :message="t('iw.categoriesUnavailable')" @retry="reloadCategories()" />
			<template v-else-if="categories.length">
				<nav class="j-chips" :aria-label="t('iw.journal.category')">
					<NuxtLink
						v-for="group in groups" :key="group.key" :aria-current="String(activeGroup?.id || 0) === group.key ? 'page' : undefined"
						:to="{ path: route.path, query: group.key === '0' ? {} : { categoryId: group.key }, hash: route.hash }"
					>
						{{ group.label }}
					</NuxtLink>
				</nav>
				<label v-if="topics.length > 6" class="topics iw-field">
					{{ t('iw.journal.topic') }}
					<IwSelect :label="t('iw.journal.topic')" :model-value="String(selectedId)" :items="topicItems" @update:model-value="selectCategory" />
				</label>
				<IwChoices v-else-if="topics.length" class="topics" :model-value="String(selectedId)" :items="topics" :label="t('iw.journal.topic')" @update:model-value="selectCategory" />
			</template>
			<p v-if="pending" role="status">
				{{ t('iw.journal.loading') }}
			</p>
			<IwNotice v-else-if="error" kind="error" :message="t('iw.member.unable')" @retry="refresh()" />
			<div v-else-if="visibleGuides.length" class="j-card-grid" :class="{ 'j-single': visibleGuides.length === 1, 'j-pair': visibleGuides.length === 2 }">
				<IwGuideTile v-for="(item, index) in visibleGuides" :key="item.id" directory :eager="index === 0" :guide="item" />
			</div>
			<IwNotice v-else-if="!categoryError" :message="t('iw.journal.noMatch')">
				<IwButton v-if="selectedId || invalid" variant="link" arrow @click="selectCategory('0')">
					{{ t('iw.journal.all') }}
				</IwButton>
			</IwNotice>
			<nav v-if="visibleGuides.length && pageCount > 1" class="j-pages" :aria-label="t('iw.journal.all')">
				<NuxtLink v-if="page > 1" :to="pageLink(page - 1)" class="link" rel="prev">
					{{ t('iw.member.previous') }}
				</NuxtLink>
				<span>{{ t('iw.member.page', { page, count: pageCount }) }}</span>
				<NuxtLink v-if="page < pageCount" :to="pageLink(page + 1)" class="link" rel="next">
					{{ t('iw.member.next') }}
				</NuxtLink>
			</nav>
		</section>
		<section v-if="isFiltered && relatedTrips.length" class="j-space">
			<header class="j-top">
				<h2 class="j-heading">
					{{ t('iw.journal.relevant') }}
				</h2>
				<NuxtLink class="link" :to="$path({ path: '/case', query: { categoryId: String(selectedId) } })">
					{{ t('explore.seeTrips') }} <IwIcon name="right" />
				</NuxtLink>
			</header>
			<div class="j-card-grid" :class="{ 'j-single': relatedTrips.length === 1, 'j-pair': relatedTrips.length === 2 }">
				<IwJourneyTile v-for="trip in relatedTrips" :key="trip.id" :trip="trip" :cities="cities" />
			</div>
		</section>
		<IwJourneyPlan :city="city" />
	</div>
</template>

<style scoped>
.j-pages { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 20px; margin-top: 24px; }
.j-pages .link { display: inline-flex; align-items: center; min-height: 44px; }
.topics { max-width: 100%; margin-bottom: 24px; }
.topics.iw-field { width: min(100%, 380px); }
</style>
