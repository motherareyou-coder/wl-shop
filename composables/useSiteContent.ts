import { managedTextKeys } from '~/config/managed-content'

/**
 * 站点内容（后台可编辑的运营内容）的共享请求：页面头图与轮播、站点数字、常见问题、图片说明与署名。
 * 这些内容以前写死在前端（本地图片、语言包、配置文件），现在统一从后台接口取。
 */

/** 轮播图位置：与后台 BannerPositionEnum 的编号一致 */
export const BANNER_POSITION = {
	/** 首页轮播（可多张） */
	HOME: 1,
	/** 定制页顶部大图 */
	CUSTOM_HERO: 6,
	/** 攻略页顶部大图 */
	ARTICLES_HERO: 7,
	/** 陪同页顶部大图 */
	COMPANION_HERO: 8,
	/** 全套服务页顶部大图 */
	FULL_HERO: 9,
} as const

export interface BannerVO {
	id: number
	title: string
	/** 跳转地址（站内路径，不带语言前缀）；'/' 或空表示不跳转 */
	url: string
	picUrl: string
	h5PicUrl: string
	videoUrl: string
	destinationId?: number
	altText: string
	position: number
	sort: number
}

export interface SiteStatVO {
	value: string
	label: string
}

export interface FaqVO {
	question: string
	answer: string
}

export interface FileMetaVO {
	url: string
	alt: string
	credit: string
}

/** 服务端取过的数据在客户端后续导航里直接复用，不重复请求 */
function reuseCachedData(key: string, nuxtApp: any) {
	return import.meta.server || nuxtApp.isHydrating ? nuxtApp.payload.data[key] : undefined
}

/**
 * 某个位置下已开启的轮播图，接口已按排序值从大到小；页面头图取第一张。
 * 接口异常时返回空数组，页面按「没有头图」处理，不会让整页报错
 */
export async function useBanners(position: number): Promise<BannerVO[]> {
	const { data, error } = await useAPI<any[]>('promotion/banner/list', {
		params: { position },
		key: `banners-${position}`,
		transform: res => (Array.isArray(res) ? res : []).map(item => ({
			id: Number(item.id) || 0,
			title: item.title || '',
			url: item.url || '',
			picUrl: item.picUrl || '',
			videoUrl: /^(?:https:\/\/|\/[^/])/.test(item.videoUrl || '') ? item.videoUrl : '',
			destinationId: Number(item.destinationId) || undefined,
			altText: item.altText || '',
			h5PicUrl: item.h5PicUrl || item.picUrl || '',
			position: Number(item.position) || 0,
			sort: Number(item.sort) || 0,
		})),
		getCachedData: reuseCachedData,
	})
	return error.value ? [] : ((data.value || []) as BannerVO[])
}

/** 页面顶部的大图：该位置排序最靠前的一张；没有配置时返回空串 */
export async function usePageHero(position: number): Promise<string> {
	return (await useBanners(position))[0]?.picUrl || ''
}

/** 已开启的站点数字（首页、定制页、行程页展示），按排序值从小到大；接口异常时为空数组 */
export async function useSiteStats(): Promise<Ref<SiteStatVO[]>> {
	const { data, error } = await useAPI<any[]>('promotion/site-stat/list', {
		key: 'site-stats',
		transform: res => (Array.isArray(res) ? res : []).map(item => ({
			value: item.value || '',
			label: item.label || '',
		})),
		getCachedData: reuseCachedData,
	})
	return computed<SiteStatVO[]>(() => (error.value ? [] : (data.value || []) as SiteStatVO[]))
}

/** 某个页面下已开启的常见问题，按排序值从小到大；页面上的结构化数据用同一份数据生成 */
export async function useFaqList(scene: 'home' | 'custom'): Promise<FaqVO[]> {
	const { data, error } = await useAPI<any[]>('promotion/faq/list', {
		params: { scene },
		key: `faq-${scene}`,
		transform: res => (Array.isArray(res) ? res : []).map(item => ({
			question: item.question || '',
			answer: item.answer || '',
		})),
		getCachedData: reuseCachedData,
	})
	return error.value ? [] : ((data.value || []) as FaqVO[])
}

export interface SiteTextVO {
	scene: string
	code: string
	content: string
}

/** 把文字标识拆成路径：'iw.service.hostFaq[0].q' → ['iw', 'service', 'hostFaq', 0, 'q'] */
function toSiteTextPath(code: string): (string | number)[] {
	return code.split('.').flatMap((part) => {
		const [name, ...indexes] = part.split(/[[\]]/).filter(Boolean)
		return [name, ...indexes.map(Number)]
	})
}

/** 沿路径找到位置后写入一条覆盖；语言包里没有这一层时先建一个空的，数组后面接的序号会留空 */
function applySiteText(messages: Record<string, any>, code: string, content: string) {
	const path = toSiteTextPath(code)
	if (!path[0])
		return
	let node = messages
	for (let i = 0; i < path.length - 1; i++) {
		const key = path[i]
		if (Array.isArray(node[key]))
			node[key] = [...node[key]]
		else if (node[key] && typeof node[key] === 'object')
			node[key] = { ...node[key] }
		else
			node[key] = typeof path[i + 1] === 'number' ? [] : {}
		node = node[key]
	}
	node[path[path.length - 1]] = content
}

/**
 * 后台填的文字按纯文本显示。花括号、竖线、@ 在翻译函数里有特殊含义（变量、复数、引用别的文案），
 * 在这里写成字面量，避免后台一句普通的话被当成语法解析
 */
function escapeSiteText(content: string): string {
	return content.replace(/[{}|@]/g, char => `{'${char}'}`)
}

/** 运营内容按租户与语言隔离，关闭、删除和失败都不能重新出现本地业务值。 */
export function useWinkContent() {
	return useState<Record<string, string>>('wink-content', () => ({}))
}

export function useSupportEmail() {
	const content = useWinkContent()
	return computed(() => {
		const address = content.value['iw.supportEmail'] || ''
		return /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#.]+$/.test(address) ? address : ''
	})
}

export function useWinkBudgets() {
	const content = useWinkContent()
	return computed(() => Object.entries(content.value)
		.filter(([key]) => /^iw\.budget\.\d+$/.test(key))
		.map(([, value]) => value))
}

export async function useSiteTexts() {
	const i18n = useI18n()
	const locale = i18n.locale.value
	const content = useWinkContent()
	const { apiBaseProxyPath, tenantId } = useRuntimeConfig().public
	// 公开接口异常时不能触发会员令牌刷新或注销。仅在同一次 SSR 和水合中复用。
	const { data, error } = await useFetch('promotion/site-text/list', {
		key: `site-texts-${tenantId}-${locale}`,
		baseURL: apiBaseProxyPath,
		headers: { 'tenant-id': tenantId, 'Accept-Language': locale },
		transform: (res: any): SiteTextVO[] => {
			if (res?.code !== 0 || !Array.isArray(res.data))
				throw new Error('Site text unavailable')
			return res.data.filter((row: SiteTextVO) => row && typeof row.content === 'string' && row.content.trim())
		},
	})
	const keys = new Set<string>(managedTextKeys)
	const records: Record<string, string> = {}
	if (!error.value) {
		for (const row of data.value || []) {
			if (keys.has(row.code) || /^iw\.(?:budget\.\d+|assurance\.[123]\.(?:title|text))$/.test(row.code))
				records[row.code] = row.content.trim()
		}
	}
	content.value = records
	const messages = { ...i18n.getLocaleMessage(locale) }
	for (const code of managedTextKeys) {
		// 故障时只保留对应页面的基础 SEO 标题与描述。价格、承诺、联系方式仍按空值处理。
		if (error.value && /^seo\.\w+\.(?:title|description)$/.test(code))
			continue
		applySiteText(messages, code, escapeSiteText(records[code] || ''))
	}
	i18n.setLocaleMessage(locale, messages)
	return content
}

/**
 * 按地址批量取图片的说明与署名（导航缩略图、页面头图等不在行程图集里的图片用）。
 * 返回 key 为地址的映射；没有登记说明的地址不在结果里。接口一次最多 50 个地址
 */
export async function useFileMetaMap(urls: string[]): Promise<Record<string, FileMetaVO>> {
	const list = [...new Set((urls || []).filter(Boolean))]
	if (list.length > 50) {
		const batches = Array.from({ length: Math.ceil(list.length / 50) }, (_, i) => useFileMetaMap(list.slice(i * 50, (i + 1) * 50)))
		return Object.assign({}, ...await Promise.all(batches))
	}
	const empty: Record<string, FileMetaVO> = {}
	if (!list.length)
		return empty
	// 缓存 key 按整组地址算：同一页面里同一组图片只请求一次，不同页面互不串用
	let hash = 5381
	for (const ch of list.join('|'))
		hash = ((hash << 5) + hash + ch.charCodeAt(0)) | 0
	const { data, error } = await useAPI<any[]>('infra/file/meta', {
		params: { urls: list.join(',') },
		key: `file-meta-${list.length}-${hash}`,
		transform: res => Object.fromEntries((Array.isArray(res) ? res : []).map(item => [item.url, {
			url: item.url,
			alt: item.alt || '',
			credit: item.credit || '',
			width: item.width,
			height: item.height,
		}])),
		getCachedData: reuseCachedData,
	})
	return error.value ? empty : ((data.value || empty) as Record<string, FileMetaVO>)
}
