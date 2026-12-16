<script setup lang="ts">
import type { GuideCategory } from '~/composables/useGuideApi'
import { categoryWithDescendants, findCategoryPath, flattenCategories, useGuideCategories, useGuides } from '~/composables/useGuideApi'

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
const [{ data: categoryTree }, guides] = await Promise.all([
	useGuideCategories(),
	useGuides(),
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
		return guides
	const ids = new Set(categoryWithDescendants(selectedPath.value[selectedPath.value.length - 1] || null))
	return guides.filter(g => ids.has(g.categoryId))
})

function selectCategory(id: number) {
	router.push({ query: id ? { categoryId: String(id) } : {}, hash: route.hash })
}

// SEO：按分类筛选的页面带上分类名；分类下还没有已发布攻略时不收录（不给搜索引擎一个空页面）
const isEmpty = !visibleGuides.value.length
const isFiltered = selectedId.value > 0 && Boolean(selectedName.value)
useSEO({
	routeKey: 'articleList',
	...(isFiltered
		? {
				title: `${selectedName.value} - China Travel Guides`,
				description: `China travel guides about ${selectedName.value}, written by the iswink planning team.`,
			}
		: {}),
	noIndex: isEmpty,
	breadcrumbs: isFiltered
		? [
				{ name: 'Home', url: domain },
				{ name: 'Travel Guides', url: `${domain}/en/articles` },
				{ name: selectedName.value, url: `${domain}${route.path}` },
			]
		: [
				{ name: 'Home', url: domain },
				{ name: 'Travel Guides', url: `${domain}/en/articles` },
			],
})
</script>

<template>
	<div class="guide-list-page">
		<!-- ① Hero -->
		<section class="guide-list-hero">
			<div class="guide-list-hero__bg"></div>
			<div class="guide-list-hero__inner">
				<span class="guide-list-hero__eyebrow">{{ $t('tour.guideList.eyebrow') }}</span>
				<h1 class="guide-list-hero__title">
					{{ isFiltered ? selectedName : $t('tour.guideList.heroTitle') }}
				</h1>
				<p class="guide-list-hero__subtitle">
					{{ isFiltered ? $t('seo.articleList.description') : $t('tour.guideList.heroSub') }}
				</p>
			</div>
		</section>

		<!-- ② 分类标签 + 攻略卡片 -->
		<section class="guide-list-main">
			<div class="guide-list-main__inner">
				<div v-if="categories.length" class="guide-list-main__tabs">
					<button
						v-for="tab in groupTabs"
						:key="tab.id"
						class="guide-list-main__tab"
						:class="{ 'guide-list-main__tab--active': (activeGroup?.id || 0) === tab.id }"
						@click="selectCategory(tab.id)"
					>
						{{ tab.name }}
					</button>
				</div>
				<div v-if="childTabs.length" class="guide-list-main__tabs guide-list-main__tabs--sub">
					<button
						v-for="tab in childTabs"
						:key="tab.id"
						class="guide-list-main__tab"
						:class="{ 'guide-list-main__tab--active': selectedId === tab.id }"
						@click="selectCategory(tab.id)"
					>
						{{ tab.name }}
					</button>
				</div>

				<h2 class="guide-list-main__heading">
					{{ isFiltered ? t('tour.guideList.allInGroup', { name: selectedName }) : t('tour.guideList.filterAll') }}
					<span v-if="visibleGuides.length" class="guide-list-main__count">{{ t('tour.guideList.countLabel', { n: visibleGuides.length }) }}</span>
				</h2>

				<div v-if="visibleGuides.length" class="guide-list-main__grid">
					<GuideCard v-for="g in visibleGuides" :key="g.id" :item="g" />
				</div>
				<!-- 空态：没有已发布的攻略就照实说，不拿占位内容顶替 -->
				<div v-else class="guide-list-main__empty">
					{{ $t('tour.guideList.empty') }}
				</div>
			</div>
		</section>

		<!-- ③ 示例行程入口 -->
		<section class="guide-list-trips">
			<div class="guide-list-trips__inner">
				<h2 class="guide-list-trips__title">
					{{ $t('tour.guideList.tripsTitle') }}
				</h2>
				<p class="guide-list-trips__desc">
					{{ $t('tour.guideList.tripsDesc') }}
				</p>
				<NuxtLink :to="$path('/case')" class="guide-list-trips__link">
					{{ $t('tour.guideList.tripsLink') }} →
				</NuxtLink>
			</div>
		</section>

		<!-- ④ 定制 CTA -->
		<section class="guide-list-cta">
			<div class="guide-list-cta__inner">
				<h2 class="guide-list-cta__title">
					{{ $t('tour.guideList.ctaTitle') }}
				</h2>
				<p class="guide-list-cta__desc">
					{{ $t('tour.guideList.ctaDesc') }}
				</p>
				<NuxtLink :to="$path('/custom')" class="guide-list-cta__btn">
					{{ $t('tour.guideList.ctaBtn') }}
				</NuxtLink>
			</div>
		</section>
	</div>
</template>

<style lang="scss" scoped>
@import url('./guide-list.scss');
</style>
