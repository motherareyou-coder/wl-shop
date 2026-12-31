// llms.txt 与旅行页共用目的地目录。
// 只请求公开目录，不转发访客的 Cookie、账号或搜索条件。
const fixedPages = [
	['Home', '/en', 'private China tours and travel companion service'],
	['Custom Trip', '/en/custom', 'private itinerary planning with a dedicated trip planner'],
	['Companion Service', '/en/companion', 'request a local travel companion for your trip in China'],
	['Full Service', '/en/full', 'custom itinerary plus companion, planned by one team'],
	['Trip Ideas & Sample Itineraries', '/en/case', 'day-by-day sample routes'],
	['Destinations', '/en/destinations', 'places to visit in China'],
	['Service Team', '/en/staff', 'travel companions, cultural guides and trip planners'],
	['China Travel Guides', '/en/articles', 'destination guides and practical tips, with article pages under `/en/articles/`'],
	['How it works', '/en/how-it-works', 'planning a trip and requesting a quote'],
	['Help', '/en/help', 'service information and support'],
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
	const site = (config.public.domain || 'https://www.iswink.com').replace(/\/+$/, '')
	const pages = fixedPages.map(([label, path, desc]) => `- [${label}](${site}${path}): ${desc}`)
	try {
		const result = await publicApi<{ code: number, data: { name: string, slug: string, description: string }[] }>('promotion/travel-catalog/destinations')
		if (result?.code === 0 && Array.isArray(result.data)) {
			const destinations = result.data
				.filter(row => row?.name && row.description && row.slug && /^[a-z0-9-]+$/i.test(row.slug))
				.map(row => `- [${row.name.replace(/[\\[\]\r\n]/g, ' ')}](${site}/en/destinations/${encodeURIComponent(row.slug)})`)
			if (destinations.length)
				pages.push('', '## Destinations', '', ...destinations)
		}
	}
	catch {
		// 目录暂不可用时保留固定入口。
	}
	const text = [
		'# wink',
		'',
		'> wink helps English-speaking travellers plan private trips in China. Request a custom itinerary, a local companion or both.',
		'',
		'## Key pages',
		'',
		...pages,
		'',
		'## Notes',
		'',
		'- Sample itineraries illustrate possible routes. Travellers can request changes to match their dates, pace and budget.',
		'- Prices and new quotes are in US dollars (USD). Sample itinerary prices are starting estimates. Check the stated group size or per-person basis, inclusions and final quote before booking.',
		'- The site is published in English.',
		`- Sitemap: ${site}/sitemap_index.xml`,
		'',
	].join('\n')
	setHeader(event, 'content-type', 'text/plain; charset=utf-8')
	return text
}, { maxAge: 300, swr: true })
