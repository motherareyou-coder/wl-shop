<script setup lang="ts">
import type { GuideCategory } from '~/composables/useGuideApi'
import { categoryWithDescendants, findCategoryPath, flattenCategories, useGuideCategories, useGuidePage } from '~/composables/useGuideApi'
import { BANNER_POSITION, usePageHero } from '~/composables/useSiteContent'
import { tripsForCategory } from '~/config/destinations'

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
const [{ data: categoryTree, error: categoryError, refresh: reloadCategories }, { guides, error, pending, refresh }, trips] = await Promise.all([
	useGuideCategories(),
	useGuidePage(),
	useAllTrips(),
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
const visibleGuides = computed(() => {
	if (!selectedId.value)
		return guides.value
	const ids = new Set(categoryWithDescendants(selectedPath.value[selectedPath.value.length - 1] || null))
	return guides.value.filter(g => ids.has(g.categoryId))
})

function selectCategory(key: string) {
	const id = Number(key)
	router.push({ query: id ? { categoryId: String(id) } : {}, hash: route.hash })
}

// SEO：按分类筛选的页面带上分类名；分类下还没有已发布攻略时不收录（不给搜索引擎一个空页面）
const hero = await usePageHero(BANNER_POSITION.ARTICLES_HERO)
const isFiltered = computed(() => selectedId.value > 0 && Boolean(selectedName.value))
const groups = computed(() => groupTabs.value.map(tab => ({ key: String(tab.id), label: tab.name })))
const topics = computed(() => childTabs.value.map(tab => ({ key: String(tab.id), label: tab.name })))

// 行程栏：选了分类时只放归属到该分类的行程（导航点进来的分类可以只有行程、没有攻略，这里不再是死胡同）；
// trips 是 useAllTrips 返回的普通数组
const relatedTrips = computed(() => isFiltered.value ? tripsForCategory(selectedId.value, trips, 4) : trips.slice(0, 4))

useSEO({
	routeKey: 'articleList',
	get title() {
		return isFiltered.value ? `${selectedName.value} - China Travel Guides` : undefined
	},
	get description() {
		return isFiltered.value ? `China travel guides about ${selectedName.value}, written by the iswink planning team.` : undefined
	},
	get noIndex() {
		return selectedId.value > 0 && !visibleGuides.value.some(guide => guide.indexable)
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
	<div>
		<IwPageIntro :label="t('iw.journal.label')" :title="t('iw.journal.title')" :accent="t('iw.journal.accent')" :lead="t('iw.journal.lead')" :photo="hero">
			<IwButton v-if="!guides.length" :to="$path('/case')" arrow>
				{{ t('iw.allTrips') }}
			</IwButton>
		</IwPageIntro>

		<section v-if="guides.length || pending || error || selectedId || categoryError" class="iw-container directory" :aria-label="t('iw.journal.all')">
			<IwNotice v-if="categoryError" kind="error" :message="t('iw.categoriesUnavailable')" @retry="reloadCategories()" />
			<template v-else-if="categories.length">
				<IwChoices :model-value="String(activeGroup?.id || 0)" :items="groups" :label="t('iw.journal.category')" tabs @update:model-value="selectCategory" />
				<label v-if="topics.length > 6" class="topics topic-select iw-field">
					{{ t('iw.journal.topic') }}
					<!-- 首次访问带分类的链接时，SSR 的选中状态必须在 option 上。 -->
					<select class="iw-input" @change="selectCategory(($event.target as HTMLSelectElement).value)">
						<option v-for="topic in topics" :key="topic.key" :value="topic.key" :selected="topic.key === String(selectedId)">
							{{ topic.label }}
						</option>
					</select>
				</label>
				<IwChoices v-else-if="topics.length" class="topics" :model-value="String(selectedId)" :items="topics" :label="t('iw.journal.topic')" @update:model-value="selectCategory" />
			</template>
			<p v-if="pending" role="status">
				{{ t('iw.journal.loading') }}
			</p>
			<IwNotice v-else-if="error" kind="error" :message="t('iw.member.unable')" @retry="refresh()" />
			<template v-else-if="visibleGuides.length">
				<header>
					<h2 class="iw-heading">
						{{ selectedName || t('iw.journal.all') }}
					</h2>
					<span role="status">{{ visibleGuides.length === 1 ? t('iw.journal.one') : t('tour.guideList.countLabel', { n: visibleGuides.length }) }}</span>
				</header>
				<div class="iw-grid-cards">
					<GuideCard v-for="item in visibleGuides" :key="item.id" :item="item" />
				</div>
			</template>
			<IwNotice v-else-if="!categoryError" class="empty" :message="t('iw.journal.noMatch')">
				<IwButton variant="link" arrow @click="selectCategory('0')">
					{{ t('iw.journal.all') }}
				</IwButton>
			</IwNotice>
		</section>

		<IwSection v-if="relatedTrips.length" tone="mist" :title="t('iw.ideas')" :intro="t('iw.ideasIntro')" :action="t('iw.allTrips')" :to="isFiltered ? $path({ path: '/case', query: { categoryId: String(selectedId) } }) : $path('/case')">
			<IwRail :label="t('iw.ideas')">
				<TripCard v-for="trip in relatedTrips" :key="trip.id" :item="trip" />
			</IwRail>
		</IwSection>
		<IwGuideCta />
	</div>
</template>

<style scoped>
.intro .iw-action, .topics { margin-top: var(--iw-space-6); }
.topic-select { width: min(100%, 25rem); }
.directory { padding-block: var(--iw-padding) var(--iw-section); }
.directory header { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-block: var(--iw-padding); }
.directory header span { font-size: var(--iw-small); color: var(--iw-muted); }
.directory .iw-grid-cards { row-gap: var(--iw-space-10); }
.empty, [role=alert] { margin-top: 24px; }
@media (min-width: 1025px) {
	.iw-grid-cards { --iw-cols-cards: 3; }
}
</style>
