// llms.txt：给 AI 搜索读的站点说明。页面入口是固定的，目的地清单按后台分类树生成（以前是手写的，会漏掉新目的地）。
// 只请求公开目录，不转发访客的 Cookie、账号或搜索条件。
const fixedPages = [
	['Home', '/en', 'private China tours and travel companion service'],
	['Custom Trip', '/en/custom', 'private itinerary planning with a dedicated trip planner'],
	['Companion Service', '/en/companion', 'a vetted travel companion for your trip in China'],
	['Full Service', '/en/full', 'custom itinerary plus companion, planned by one team'],
	['Trip Ideas & Sample Itineraries', '/en/case', 'day-by-day sample routes'],
	['Service Team', '/en/staff', 'travel companions, cultural guides and trip planners'],
	['China Travel Guides', '/en/articles', 'destination guides and practical tips, with article pages under `/en/articles/`'],
]

export default defineCachedEventHandler(async (event) => {
	const config = useRuntimeConfig(event)
	// Nitro 任务不使用浏览器的登录插件。用独立的公开客户端固定租户和上游。
	const publicApi = $fetch.create({
		baseURL: `${config.apiTargetUrl}/app-api/`,
		headers: { 'tenant-id': String(config.public.tenantId) },
		timeout: 5000,
		retry: 0,
	})
	// 目的地 = 分类树里排在第一个的一级分类（导航里的目的地）下的子分类；接口异常时不写目的地清单
	let destinationList = ''
	try {
		const tree = await publicApi<any>('promotion/mall-article-category/list/top', { query: { num: 6 } })
		const group = Array.isArray(tree?.data) ? tree.data[0] : null
		const names = (group?.childCategory || group?.children || []).map((item: any) => String(item?.name || '').trim()).filter(Boolean)
		if (names.length)
			destinationList = ` for ${names.join(', ')}`
	}
	catch {
		// 分类树取不到时只保留固定入口
	}
	const site = config.public.domain || 'https://www.iswink.com'
	const pages = fixedPages.map(([label, path, desc]) => `- [${label}](${site}${path}): ${desc}${path === '/en/case' ? destinationList : ''}`)
	const text = [
		'# iswink',
		'',
		'> iswink plans private custom trips in China for English-speaking travelers: itinerary planning by a dedicated planner, a vetted travel companion on the ground, or the full service in one request.',
		'',
		'## Key pages',
		'',
		...pages,
		'',
		'## Notes',
		'',
		'- Sample itineraries are written by the iswink planning team to show what a trip can look like. They are not records of specific customers\' bookings. Every route can be adjusted to the traveller\'s dates, pace and budget.',
		'- Prices shown with itineraries are starting estimates in CNY for the group size stated, excluding international flights. A firm quote is given after a traveller submits their request.',
		'- The site is published in English. Chinese URLs under `/zh/` redirect permanently to the matching English page.',
		`- Sitemap: ${site}/sitemap_index.xml`,
		'',
	].join('\n')
	setHeader(event, 'content-type', 'text/plain; charset=utf-8')
	return text
}, { maxAge: 300, swr: true })
