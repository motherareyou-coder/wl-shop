<script setup lang="ts">
import type { Guide, GuideCategory } from '~/composables/useGuideApi'
import { findCategoryPath, flattenCategories, mapGuide, useGuideCategories, useGuides } from '~/composables/useGuideApi'
import { relatedByDestination } from '~/config/destinations'

defineOptions({ name: 'GuideDetail' })
definePageMeta({ layout: 'travel', title: 'Travel Guide' })

const route = useRoute()
const { domain } = useRuntimeConfig().public
// 非数字地址会落进 [id] 动态路由：直接 404
const id = parseRouteId(route.params.id)
if (id === null)
	failDetailPage(null, 'Guide not found', 'Failed to load guide')

// ===== 数据：promotion/mall-article（旅行攻略）=====
// 攻略只读旅行文章体系。旧的 promotion/article 是商城积分 / 会员说明，两边 id 相互独立，不在攻略页混读
// 正文是页面主体内容，必须服务端渲染（SEO 规范 §1.2），否则搜索引擎读到的是空页面
const [{ data: raw, error }, { data: categoryTree }, allGuides, allTrips] = await Promise.all([
	// 未启用（草稿、已下线）的攻略接口返回 null，对外一律视为不存在
	useAPI<any>('promotion/mall-article/get', { params: { id }, transform: res => (res ? mapGuide(res) : null) }),
	useGuideCategories(),
	useGuides(),
	// 行程库全站共用一份请求（见 useTripApi）：用来放同目的地的示例行程
	useAllTrips(),
])

// 接口业务错误（攻略不存在）或数据为空 → 真实 404；服务端故障 → 5xx，让搜索引擎稍后重试
if (error.value || !raw.value)
	failDetailPage(error.value, 'Guide not found', 'Failed to load guide')
const guide = ref<Guide>(raw.value)

// 正文由后台富文本录入，渲染前净化（v-html 只吃白名单标签）
const contentHtml = computed(() => toSafeRichText(guide.value.content))

const categories = computed<GuideCategory[]>(() => flattenCategories(categoryTree.value))
const categoryPath = computed(() => findCategoryPath(categories.value, guide.value.categoryId))

// 相关攻略：同分类优先，最多 3 篇；服务端渲染，保证攻略之间有内链
const relatedGuides = computed(() => {
	const categoryId = guide.value.categoryId
	return allGuides
		.filter(g => g.id !== id)
		.sort((a, b) => Number(b.categoryId === categoryId) - Number(a.categoryId === categoryId) || b.id - a.id)
		.slice(0, 3)
})

// 同目的地的示例行程（按标题判断）：目的地类攻略才有，最多 3 条；都是明确标注的示例行程
const relatedTrips = computed<any[]>(() => relatedByDestination(guide.value.title, allTrips))

// 回调内 $t 不可用（intlify 上下文限制），setup 期预计算
const guidesLabel = $t('tour.guideList.heroTitle')

const { gtag } = useGtag()
onMounted(() => {
	// 浏览量是客户端行为，不参与服务端渲染
	gtag('event', 'screen_view', { screen_name: 'guide-detail' })
	$api('promotion/mall-article/add-browse-count', { method: 'put', params: { id } }).catch(() => {})
})

// 动态面包屑：首页 > 攻略 > [分类] > [标题]
route.meta.breadcrumb = [
	{ label: guidesLabel, to: '/articles' },
	...(guide.value.categoryName ? [{ label: guide.value.categoryName }] : []),
	{ label: guide.value.title },
]

const schemaBreadcrumbs = [
	{ name: 'Home', url: domain },
	{ name: 'Travel Guides', url: `${domain}/en/articles` },
	...(categoryPath.value.length > 1
		? [{ name: categoryPath.value[0].name, url: `${domain}/en/articles?categoryId=${categoryPath.value[0].id}` }]
		: []),
	{ name: guide.value.title, url: `${domain}${route.path}` },
]

useSEO({
	routeKey: 'articleDetail',
	title: guide.value.title,
	description: guide.value.introduction,
	keywords: guide.value.keyWords ? guide.value.keyWords.split(',').map(s => s.trim()).filter(Boolean) : [],
	// 结构化数据里只放页面真实拥有的图片，没有封面就不输出 image
	image: guide.value.picUrl || undefined,
	type: 'article',
	article: {
		headline: guide.value.title,
		author: guide.value.author || 'iswink Planning Team',
		authorIsOrganization: true,
		datePublished: guide.value.dateIso,
		image: guide.value.picUrl || undefined,
	},
	breadcrumbs: schemaBreadcrumbs,
})
</script>

<template>
	<article v-if="guide" class="guide-detail-page">
		<div class="guide-detail__container">
			<div class="guide-detail__article">
				<!-- ① 标题区 -->
				<header class="guide-detail__head">
					<div class="guide-detail__tags">
						<span v-if="guide.categoryName" class="guide-detail__category">{{ guide.categoryName }}</span>
					</div>
					<!-- h1 = 攻略标题 -->
					<h1 class="guide-detail__title">
						{{ guide.title }}
					</h1>
					<p class="guide-detail__byline">
						{{ $t('tour.guideDetail.byAuthor', { name: guide.author || 'iswink Planning Team' }) }}
						<template v-if="guide.date">
							· {{ guide.date }}
						</template>
						· {{ $t('tour.guideList.readingTime', { n: guide.readingMinutes }) }}
					</p>
				</header>

				<!-- ② 封面（首屏大图） -->
				<TripPhoto
					v-if="guide.picUrl"
					:src="guide.picUrl"
					:alt="guide.title"
					class="guide-detail__cover"
					:width="1200"
					:height="675"
					eager
					sizes="(max-width: 900px) 100vw, 860px"
				/>

				<!-- ③ 正文（后台富文本，渲染前已净化） -->
				<div class="guide-detail__content rich-text" v-html="contentHtml"></div>

				<!-- ④ 实用信息提醒 -->
				<p class="guide-detail__note">
					{{ $t('tour.guideDetail.factNote') }}
				</p>

				<!-- ⑤ 同目的地的示例行程（目的地类攻略才有；卡片上明确标注 Sample Itinerary） -->
				<section v-if="relatedTrips.length" class="guide-detail__related">
					<h2 class="guide-detail__related-title">
						{{ $t('tour.guideDetail.relatedTripsTitle') }}
					</h2>
					<div class="guide-detail__related-grid">
						<TripCard v-for="t in relatedTrips" :key="t.id" :item="t" />
					</div>
				</section>

				<!-- ⑥ 定制 CTA -->
				<section class="guide-detail__ask">
					<h2 class="guide-detail__ask-title">
						{{ $t('tour.guideDetail.askTitle') }}
					</h2>
					<p class="guide-detail__ask-desc">
						{{ $t('tour.guideDetail.askDesc') }}
					</p>
					<NuxtLink :to="$path('/custom')" class="guide-detail__ask-btn">
						{{ $t('tour.guideDetail.askBtn') }} →
					</NuxtLink>
				</section>

				<!-- ⑦ 相关攻略 -->
				<section v-if="relatedGuides.length" class="guide-detail__related">
					<h2 class="guide-detail__related-title">
						{{ $t('tour.guideDetail.relatedTitle') }}
					</h2>
					<div class="guide-detail__related-grid">
						<GuideCard v-for="g in relatedGuides" :key="g.id" :item="g" />
					</div>
				</section>
			</div>
		</div>
	</article>
</template>

<style lang="scss" scoped>
@import url('./guide-detail.scss');
</style>
