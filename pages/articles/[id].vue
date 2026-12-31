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
const [{ data: raw, error }, { data: categoryTree }, allGuides, allTrips, cities] = await Promise.all([
	// 未启用（草稿、已下线）的攻略接口返回 null，对外一律视为不存在
	useAPI<Record<string, unknown>>('promotion/mall-article/get', { params: { id } }),
	useGuideCategories(),
	useGuides(),
	// 行程库全站共用一份请求（见 useTripApi）：用来放同目的地的示例行程
	useAllTrips(),
	useDestinations(),
])

// 接口业务错误（攻略不存在）或数据为空 → 真实 404；服务端故障 → 5xx，让搜索引擎稍后重试
if (error.value || !raw.value)
	failDetailPage(error.value, 'Guide not found', 'Failed to load guide')
const guide = ref<Guide>(mapGuide(raw.value))

// 正文由后台富文本录入，渲染前净化（v-html 只吃白名单标签）
// 只迁移线路库明确关联的旧案例链接，保留未映射的真实案例、参数及锚点。
const migrated = new Map(allTrips.filter(trip => trip.legacyCaseId && trip.id > 0).map(trip => [Number(trip.legacyCaseId), trip.id]))
const contentHtml = computed(() => toSafeRichText(guide.value.content).replace(
	/href="\/en\/case\/(\d+)(?=["?#])/g,
	(original, id) => migrated.has(Number(id)) ? `href="/en/trips/${migrated.get(Number(id))}` : original,
))

const categories = computed<GuideCategory[]>(() => flattenCategories(categoryTree.value))
const categoryPath = computed(() => findCategoryPath(categories.value, guide.value.categoryId))

// 相关攻略：同分类优先，最多 3 篇；服务端渲染，保证攻略之间有内链
const city = computed(() => cities.find(c => categoryPath.value.some(item => item.id === c.id)))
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
		author: guide.value.author || 'wink Planning Team',
		authorIsOrganization: !guide.value.author || guide.value.author === 'wink Planning Team',
		datePublished: guide.value.dateIso,
		image: guide.value.picUrl || undefined,
	},
	breadcrumbs: schemaBreadcrumbs,
})
</script>

<template>
	<div class="itinerary j-page">
		<IwBreadcrumb class="j-crumbs" :items="breadcrumbs" />
		<article>
			<header class="j-article-top">
				<div class="j-label">
					{{ $t('explore.tips') }}<template v-if="guide.categoryName">
						· {{ guide.categoryName }}
					</template>
				</div>
				<h1 class="j-title">
					{{ guide.title }}
				</h1>
				<p v-if="guide.introduction" class="j-lead">
					{{ guide.introduction }}
				</p>
				<div class="byline">
					<span>{{ $t('tour.guideDetail.byAuthor', { name: guide.author || $t('iw.journal.defaultAuthor') }) }}</span>
					<time v-if="guide.date" :datetime="guide.dateIso">{{ guide.date }}</time>
					<span>{{ $t('tour.guideList.readingTime', { n: guide.readingMinutes }) }}</span>
				</div>
			</header>
			<div v-if="guide.picUrl" class="j-visual j-cover">
				<TripPhoto :src="guide.picUrl" :alt="guide.title" :width="1200" :height="675" eager sizes="90vw" />
			</div>
			<div class="j-reading">
				<div v-if="contentHtml" class="prose" v-html="contentHtml"></div>
				<p v-else>
					{{ $t('iw.journal.noBody') }}
				</p>
				<aside class="j-box">
					<div class="j-label">
						{{ city?.name || $t('explore.before') }}
					</div>
					<h2 class="j-subhead">
						{{ $t('explore.around') }}
					</h2>
					<p>{{ $t('tour.guideDetail.factNote') }}</p>
					<NuxtLink v-if="city" class="btn outline" :to="$path(destinationPath(city))">
						{{ $t('explore.exploreCity', { city: city.name }) }}
					</NuxtLink>
					<NuxtLink v-else class="btn outline" :to="$path('/destinations')">
						{{ $t('explore.allDestinations') }}
					</NuxtLink>
					<NuxtLink class="link" :to="city ? `${$path('/stories')}?city=${city.id}` : $path('/stories')">
						{{ $t('explore.local') }} <IwIcon name="right" />
					</NuxtLink>
				</aside>
			</div>
		</article>
		<section v-if="relatedTrips.length" class="j-space">
			<header class="j-top">
				<h2 class="j-heading">
					{{ $t('iw.journal.relevant') }}
				</h2>
				<NuxtLink class="link" :to="$path('/case')">
					{{ $t('explore.seeTrips') }} <IwIcon name="right" />
				</NuxtLink>
			</header>
			<div class="j-card-grid" :class="{ 'j-single': relatedTrips.length === 1, 'j-pair': relatedTrips.length === 2 }">
				<IwJourneyTile v-for="trip in relatedTrips" :key="trip.id" :trip="trip" :cities="cities" />
			</div>
		</section>
		<section v-if="relatedGuides.length" class="j-space">
			<header class="j-top">
				<h2 class="j-heading">
					{{ $t('iw.journal.next') }}
				</h2>
				<NuxtLink class="link" :to="$path('/articles')">
					{{ $t('iw.journal.all') }} <IwIcon name="right" />
				</NuxtLink>
			</header>
			<div class="j-card-grid">
				<IwGuideTile v-for="item in relatedGuides" :key="item.id" :guide="item" />
			</div>
		</section>
		<IwJourneyPlan :city="city" />
	</div>
</template>

<style scoped>
.prose { min-width: 0; overflow-wrap: anywhere; }
.byline { display: flex; justify-content: center; flex-wrap: wrap; gap: 4px 20px; color: var(--iw-muted); font-size: var(--iw-small); }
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
</style>
