import { planningGuides } from '../../config/planning-guides'
import { tourPackages } from '../../config/tour-packages'
import { canIndexTravel } from '../../utils/travelIndex'

type PublicRow = Record<string, unknown>
interface ApiResult { code: number, data?: { list?: PublicRow[], total?: number } }
function modified(raw: unknown) {
	if (!raw)
		return
	const number = Number(raw)
	const date = new Date(Number.isFinite(number) ? (number < 1e12 ? number * 1000 : number) : String(raw))
	if (date.getTime() > 0 && date.getTime() <= Date.now())
		return date.toISOString()
}
function entry(path: string, date?: unknown) {
	const lastmod = modified(date)
	return { loc: `/en${path}`, _sitemap: 'en-US', ...(lastmod ? { lastmod } : {}) }
}

// 仅请求公开目录，绝不转发访客的 Cookie、账号或搜索条件。
export default defineCachedEventHandler(async (event) => {
	const config = useRuntimeConfig(event)
	// Nitro 任务不使用浏览器的登录插件。用独立的公开客户端固定租户和上游。
	const publicApi = $fetch.create({
		baseURL: `${config.apiTargetUrl}/app-api/`,
		headers: { 'tenant-id': String(config.public.tenantId) },
		timeout: 5000,
		retry: 0,
	})
	const paths = {
		articles: 'promotion/mall-article/page',
		case: 'promotion/case-share/page',
		staff: 'member/service-provider/public-page',
	}
	async function directory(kind: keyof typeof paths) {
		const ids = new Set<number>()
		const entries: ReturnType<typeof entry>[] = []
		const pageSize = 100
		try {
			for (let pageNo = 1; ;pageNo++) {
				const result = await publicApi<ApiResult>(paths[kind], { query: { pageNo, pageSize } })
				if (result.code !== 0 || !Array.isArray(result.data?.list))
					break
				const previous = ids.size
				for (const row of result.data.list) {
					const id = Number(row.id)
					if (!Number.isSafeInteger(id) || id <= 0 || ids.has(id))
						continue
					ids.add(id)
					if (canIndexTravel(kind, row))
						entries.push(entry(`/${kind}/${id}`, row.updateTime || row.createTime))
				}
				if (ids.size === previous || result.data.list.length < pageSize || pageNo * pageSize >= Number(result.data.total))
					break
			}
		}
		catch {
			// 保留成功分页，单个公开目录故障不影响静态页面和其他目录。
		}
		// 攻略首页已有本地原创内容，始终在下方静态列表中。后台攻略详情仍须逐条返回。
		if (entries.length && kind !== 'articles')
			entries.unshift(entry(`/${kind}`))
		return entries
	}
	const publishes = await Promise.all([directory('articles'), directory('case'), directory('staff')])
	return [
		...['', '/custom', '/companion', '/full', '/packages', '/articles', '/privacy', '/terms'].map(path => entry(path)),
		...tourPackages.map(route => entry(`/packages/${route.slug}`)),
		...planningGuides.map(guide => entry(`/articles/planning/${guide.slug}`)),
		...publishes.flat(),
	]
}, { maxAge: 300, swr: true })
