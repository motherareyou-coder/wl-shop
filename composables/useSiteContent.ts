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
	return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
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
		if (!node[key] || typeof node[key] !== 'object')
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

/**
 * 页面文案：首页、定制页、陪侍页、全套页上的宣传口径和服务起价，在后台「内容管理 → 页面文案」里改。
 * 启动时取一次，按标识覆盖语言包里的同名文字，页面上不用逐处改；停用或没有记录的文字继续用语言包里的默认值。
 * 只在 app.vue 里调用一次。接口异常时不覆盖，页面照常用默认文字
 */
export async function useSiteTexts(): Promise<Ref<SiteTextVO[]>> {
	const i18n = useI18n()
	const { apiBaseProxyPath, tenantId } = useRuntimeConfig().public
	// 不走 useAPI：那个封装遇到「未登录」会去刷新令牌，刷新不了还会退出登录。这个接口是公开的，
	// 但后端还没发布它时会被当成未登录，而这条请求每次打开站点都会发，已登录的客人会被登出。
	// 这里用原生请求：拿不到就当作没有配置，页面用语言包里的默认值
	const { data, error } = await useFetch<any>('promotion/site-text/list', {
		key: 'site-texts',
		baseURL: apiBaseProxyPath,
		headers: { 'tenant-id': tenantId },
		transform: res => (res?.code === 0 && Array.isArray(res.data) ? res.data : []).filter(item => item && item.code && item.content).map(item => ({
			scene: item.scene || '',
			code: item.code,
			content: item.content,
		})),
		getCachedData: reuseCachedData,
	})
	if (!error.value && data.value?.length) {
		const locale = i18n.locale.value
		const messages = i18n.getLocaleMessage(locale)
		for (const item of data.value)
			applySiteText(messages, item.code, escapeSiteText(item.content))
		i18n.setLocaleMessage(locale, messages)
	}
	return computed<SiteTextVO[]>(() => (error.value ? [] : (data.value || []) as SiteTextVO[]))
}

/**
 * 按地址批量取图片的说明与署名（导航缩略图、页面头图等不在行程图集里的图片用）。
 * 返回 key 为地址的映射；没有登记说明的地址不在结果里。接口一次最多 50 个地址
 */
export async function useFileMetaMap(urls: string[]): Promise<Record<string, FileMetaVO>> {
	const list = [...new Set((urls || []).filter(Boolean))].slice(0, 50)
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
		}])),
		getCachedData: reuseCachedData,
	})
	return error.value ? empty : ((data.value || empty) as Record<string, FileMetaVO>)
}
