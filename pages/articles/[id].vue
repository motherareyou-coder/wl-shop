<script setup lang="ts">
import type { Guide, GuideCategory } from '~/composables/useGuideApi'
import { findCategoryPath, flattenCategories, mapGuide, useGuideCategories, useGuides } from '~/composables/useGuideApi'
import { relatedByCategory } from '~/config/destinations'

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
	useAPI<Record<string, unknown>>('promotion/mall-article/get', { params: { id } }),
	useGuideCategories(),
	useGuides(),
	// 行程库全站共用一份请求（见 useTripApi）：用来放同目的地的示例行程
	useAllTrips(),
])

// 接口业务错误（攻略不存在）或数据为空 → 真实 404；服务端故障 → 5xx，让搜索引擎稍后重试
if (error.value || !raw.value)
	failDetailPage(error.value, 'Guide not found', 'Failed to load guide')
const guide = ref<Guide>(mapGuide(raw.value))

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

// 归属到本攻略分类的示例行程（归属关系在后台勾选），最多 3 条；都是明确标注的示例行程
const relatedTrips = computed(() => relatedByCategory([guide.value.categoryId], allTrips, undefined, 3))

// 回调内 $t 不可用（intlify 上下文限制），setup 期预计算
const guidesLabel = $t('tour.guideList.heroTitle')

const { gtag } = useGtag()
onMounted(() => {
	// 浏览量是客户端行为，不参与服务端渲染
	gtag('event', 'screen_view', { screen_name: 'guide-detail' })
	$api('promotion/mall-article/add-browse-count', { method: 'put', params: { id } }).catch(() => {})
})

// 动态面包屑：首页 > 攻略 > [分类] > [标题]
const breadcrumbs = [
	{ label: guidesLabel, to: '/articles' },
	...(guide.value.categoryName ? [{ label: guide.value.categoryName }] : []),
	{ label: guide.value.title },
]
route.meta.breadcrumb = breadcrumbs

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
	noIndex: !canIndexTravel('articles', raw.value),
	title: guide.value.title,
	description: guide.value.introduction || String(guide.value.content || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 155),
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
	<div>
		<IwBreadcrumb :items="breadcrumbs" />
		<article class="iw-container guide">
			<header>
				<p v-if="guide.categoryName" class="iw-label">
					{{ guide.categoryName }}
				</p>
				<h1 class="iw-display">
					{{ guide.title }}
				</h1>
				<p v-if="guide.introduction" class="iw-lead">
					{{ guide.introduction }}
				</p>
				<div class="byline">
					<span>{{ $t('tour.guideDetail.byAuthor', { name: guide.author || $t('iw.journal.defaultAuthor') }) }}</span>
					<time v-if="guide.date" :datetime="guide.dateIso">{{ guide.date }}</time>
					<span>{{ $t('tour.guideList.readingTime', { n: guide.readingMinutes }) }}</span>
				</div>
			</header>
			<TripPhoto
				v-if="guide.picUrl" class="cover" :src="guide.picUrl" :alt="guide.title" :width="1200" :height="675" eager
				sizes="(max-width: 1024px) 100vw, 1080px"
			/>
			<div class="reading">
				<div v-if="contentHtml" class="prose" v-html="contentHtml"></div>
				<p v-else>
					{{ $t('iw.journal.noBody') }}
				</p>
				<aside>{{ $t('tour.guideDetail.factNote') }}</aside>
			</div>
		</article>

		<IwSection v-if="relatedTrips.length" tone="mist" :title="$t('iw.journal.relevant')" :action="$t('iw.allTrips')" :to="$path('/case')">
			<div class="iw-grid-cards">
				<TripCard v-for="trip in relatedTrips" :key="trip.id" :item="trip" />
			</div>
		</IwSection>
		<IwGuideCta />
		<IwSection v-if="relatedGuides.length" :title="$t('iw.journal.next')" :action="$t('iw.journal.all')" :to="$path('/articles')">
			<div class="iw-grid-cards">
				<GuideCard v-for="item in relatedGuides" :key="item.id" :item="item" />
			</div>
		</IwSection>
	</div>
</template>

<style scoped>
.guide { padding-bottom: var(--iw-section); overflow-wrap: anywhere; }
header { text-align: center; max-width: 900px; padding-block: 16px var(--iw-padding); margin-inline: auto; }
header .iw-label { margin-top: 12px; }
h1.iw-display { margin-block: 16px; font-size: min(var(--iw-display), 3.625rem); text-wrap: balance; }
.iw-lead { max-width: 62ch; margin: auto; color: var(--iw-muted); }
.byline { display: flex; justify-content: center; flex-wrap: wrap; gap: 4px 20px; margin-top: 22px; color: var(--iw-muted); font-size: var(--iw-small); }
.cover { display: block; width: min(100%, 1080px); height: auto; aspect-ratio: 2.15; object-fit: cover; border-radius: var(--iw-r-cover); margin: auto; }
.reading { max-width: 66ch; margin: calc(var(--iw-section) * .65) auto 0; font-size: var(--iw-lead); line-height: 1.85; }
.prose :deep(h2), .prose :deep(h3), .prose :deep(h4) { font-size: var(--iw-title); line-height: 1.25; letter-spacing: -.02em; margin: 1.65em 0 .65em; font-weight: var(--iw-medium); }
.prose :deep(h2) { font-size: clamp(1.625rem, 3vw, 2rem); }
.prose :deep(p), .prose :deep(ul), .prose :deep(ol) { margin: 0 0 1.1em; }
.prose :deep(ul) { list-style: disc; padding-left: 1.5em; }
.prose :deep(ul li) { list-style: disc; }
.prose :deep(ol li) { list-style: decimal; }
.prose :deep(ol) { list-style: decimal; padding-left: 1.5em; }
.prose :deep(a) { color: var(--iw-brand); text-decoration: underline; text-underline-offset: 3px; }
.prose :deep(img), .prose :deep(video) { display: block; max-width: 100%; height: auto; margin-block: 24px; border-radius: var(--iw-r-card); }
.prose :deep(table), .prose :deep(pre) { display: block; max-width: 100%; overflow-x: auto; }
.prose :deep(td), .prose :deep(th) { padding: 12px; border: 1px solid var(--iw-border); }
.prose :deep(blockquote), aside { border-left: 3px solid var(--iw-brand); margin: 2em 0 0; padding: var(--iw-space-5); background: var(--iw-mist); }
aside { color: var(--iw-muted); font-size: var(--iw-small); }
@media (min-width: 1025px) {
	.iw-grid-cards { --iw-cols-cards: 3; }
}
@media (max-width: 720px) {
	.cover { aspect-ratio: 3/2; }
	.reading { font-size: var(--iw-body); }
}
</style>
