import type { WinkDestination } from './useTravelCatalog'
import { destinationPath } from './useTravelCatalog'

/**
 * 旅行攻略（promotion/mall-article）—— /articles 列表、详情和首页攻略区使用。
 * 注意与旧的 promotion/article（商城积分 / 会员说明）不是同一套数据，两边的 id 相互独立。
 * 接口只返回已启用的攻略；未启用（草稿、已下线）的详情对外返回 null
 */

export interface GuideSummary {
	indexable: boolean
	id: number
	categoryId: number
	categoryName: string
	title: string
	author: string
	picUrl: string
	introduction: string
	keyWords: string
	browseCount: number
	isTop: boolean
	/** 发布日期，如 '11 Dec 2026' */
	date: string
	/** 发布时间 ISO 8601，给结构化数据用；无效时间为空串 */
	dateIso: string
	/** 预计阅读分钟数 */
	readingMinutes: number
}

export interface Guide extends GuideSummary {
	content: string
}

/** 分类树节点（一级分类 → 子分类，共两级）。名称、描述、封面图都来自后台 */
export interface GuideCategory {
	id: number
	parentId: number
	name: string
	/** 一句话介绍：目的地卡的副标题 */
	description: string
	/** 封面图：导航缩略图、页面头图、目的地卡的照片 */
	picUrl: string
	destinationSlug?: string
	travelPath?: string
	children: GuideCategory[]
}

/** 后端时间兼容：createTime 可能是 'YYYY-MM-DD HH:mm:ss' 或秒级 / 毫秒级时间戳 */
function toDate(value: unknown): Date | null {
	const iso = contentDate(value)
	return iso ? new Date(iso) : null
}

/** 发布时间 → '11 Dec 2026'。固定用上海时区，服务端和浏览器输出一致 */
export function formatGuideDate(value: any): string {
	const d = toDate(value)
	if (!d)
		return ''
	return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Shanghai' })
}

/** 预计阅读时间：英文按每分钟 200 词计，最少 1 分钟 */
export function readingMinutes(content: string): number {
	const words = String(content || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
	return Math.max(1, Math.round(words / 200))
}

function mapSummary(raw: any, content: string): GuideSummary {
	const d = toDate(raw.createTime)
	return {
		id: raw.id,
		categoryId: raw.categoryId,
		categoryName: raw.categoryName || '',
		title: raw.title || '',
		author: String(raw.author || '').trim().replace(/^iswink Planning Team$/i, 'wink Planning Team'),
		picUrl: raw.picUrl || '',
		introduction: raw.introduction || '',
		keyWords: raw.keyWords || '',
		browseCount: Number(raw.browseCount) || 0,
		isTop: Boolean(raw.isTop),
		date: formatGuideDate(raw.createTime),
		dateIso: d ? d.toISOString() : '',
		readingMinutes: readingMinutes(content),
		indexable: canIndexTravel('articles', raw),
	}
}

/** 列表项：只有摘要，不带正文（阅读时长按全文算：列表接口里带 content，算完即丢） */
export function mapGuideSummary(raw: any): GuideSummary {
	return mapSummary(raw, raw.content || raw.introduction || '')
}

/** 详情：带正文 */
export function mapGuide(raw: any): Guide {
	return {
		...mapSummary(raw, raw.content || ''),
		content: String(raw.content || ''),
	}
}

/**
 * 分类树：与导航菜单（AppHeader 旅行模式）同一接口、同一参数，请求缓存可复用，不会多发一次。
 * 接口字段是 childCategory / childArticle。
 * key 固定为 guide-categories：页头、定制页、攻略页、行程列表都会调用它，没有固定键时各处会共用一个按调用位置
 * 自动生成的键，后发起的调用会把页头那次的状态重置成「加载中」，服务端就把导航渲染成骨架屏（水合不一致）。
 * 只想读取已有缓存、不发起请求的组件用 useNuxtData('guide-categories')
 */
export function useGuideCategories() {
	const nuxt = useNuxtApp()
	// 分类树显示顺序可调整。只给业务标识明确的节点附加目的地入口。
	return useAsyncData<any[]>('guide-categories', async () => {
		const [tree, places] = await Promise.all([
			nuxt.$api<any[]>('promotion/mall-article-category/list/top', { params: { num: 6 } }),
			nuxt.$api<WinkDestination[]>('promotion/travel-catalog/destinations').catch(() => []),
		])
		const byId = new Map((places || []).map(item => [item.id, item]))
		function withRoutes(node: any): any {
			const place = byId.get(node.id)
			const childCategory = (node.childCategory || node.children || []).map(withRoutes)
			const group = childCategory.length && childCategory.every((child: any) => child.destinationSlug)
			return {
				...node,
				childCategory,
				destinationSlug: place?.slug,
				travelPath: place?.slug ? destinationPath(place) : group ? '/destinations' : undefined,
			}
		}
		return Array.isArray(tree) ? tree.map(withRoutes) : []
	}, { dedupe: 'defer', getCachedData: reuseCachedData })
}

export function flattenCategories(tree: any[]): GuideCategory[] {
	return (tree || []).map(node => ({
		id: node.id,
		parentId: node.parentId || 0,
		name: node.name || '',
		description: node.description || '',
		picUrl: node.picUrl || '',
		destinationSlug: node.destinationSlug,
		travelPath: node.travelPath,
		children: flattenCategories(node.childCategory || node.children || []),
	}))
}

/** 从一级到目标分类的路径；找不到时为空数组 */
export function findCategoryPath(tree: GuideCategory[], id: number): GuideCategory[] {
	for (const node of tree || []) {
		if (node.id === id)
			return [node]
		const path = findCategoryPath(node.children, id)
		if (path.length)
			return [node, ...path]
	}
	return []
}

/** 某个分类及其全部下级分类的 id：一级分类下的攻略挂在各个子分类上，筛选时要连子分类一起算 */
export function categoryWithDescendants(node: GuideCategory | null): number[] {
	if (!node)
		return []
	return [node.id, ...(node.children || []).flatMap(categoryWithDescendants)]
}

/** 服务端取过的数据在客户端后续导航里直接复用，不重复请求 */
function reuseCachedData(key: string, nuxtApp: any) {
	return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
}

// 跨一级、二级分类过滤需要完整目录。分批读取，SSR 载荷只保留摘要。
export async function useGuidePage(params: { categoryId?: number, pageSize?: number } = {}, key = 'guides-all') {
	const nuxt = useNuxtApp()
	const { data, error, pending, refresh } = await useAsyncData(key, async () => {
		const pageSize = params.pageSize ?? 100
		const items = new Map<number, GuideSummary>()
		let total: number | undefined
		for (let pageNo = 1; ; pageNo++) {
			const page = await nuxt.$api<{ list: unknown[], total: number }>('promotion/mall-article/page', {
				params: { pageNo, pageSize, categoryId: params.categoryId },
			})
			total ??= page?.total
			if (!Array.isArray(page?.list) || !Number.isSafeInteger(page.total) || page.total !== total || page.list.length !== Math.min(pageSize, page.total - items.size))
				throw new Error('Incomplete guide directory')
			for (const item of page.list.map(mapGuideSummary)) {
				if (!item.id || items.has(item.id))
					throw new Error('Invalid guide directory')
				items.set(item.id, item)
			}
			if (items.size === page.total || params.pageSize)
				break
		}
		return [...items.values()].sort((a, b) => Number(b.isTop) - Number(a.isTop) || b.id - a.id)
	}, { getCachedData: reuseCachedData, dedupe: 'defer' })
	const guides = computed<GuideSummary[]>(() => error.value ? [] : data.value || [])
	return { guides, error, pending, refresh }
}

export async function useGuides(params: { categoryId?: number, pageSize?: number } = {}, key = 'guides-all') {
	const { guides } = await useGuidePage(params, key)
	return guides.value
}
