import type { H3Event } from 'h3'
import { contentDate } from '../../utils/contentDate'
import { canIndexTravel } from '../../utils/travelIndex'

type Row = Record<string, unknown>
function entry(path: string, date?: unknown) {
	const lastmod = contentDate(date)
	return { loc: `/en${path}`, _sitemap: 'en-US', ...(lastmod ? { lastmod } : {}) }
}
type Entries = ReturnType<typeof entry>[]
const sources = {
	articles: 'promotion/mall-article/page',
	case: 'promotion/travel-catalog/trip-page',
	staff: 'member/service-provider/public-page',
	destinations: 'promotion/travel-catalog/destinations',
	stories: 'promotion/travel-catalog/story-list',
}
type Section = keyof typeof sources
const sections = Object.keys(sources) as Section[]
const snapshots = new Map<string, { at: number, entries: Entries }>()
const running = new Map<string, Promise<Entries>>()

// 只合并并发请求。每次重新核对发布状态，快照仅在该目录临时不可用时用于短暂回退。
async function refresh(key: string, api: ReturnType<typeof $fetch.create>) {
	async function load(section: Section): Promise<Entries> {
		const path = sources[section]
		if (section === 'destinations' || section === 'stories') {
			const result = await api<{ code: number, data: Row[] }>(path)
			if (result.code !== 0 || !Array.isArray(result.data))
				throw new Error('Invalid public catalog')
			if (section === 'stories') {
				const ids = new Set<number>()
				return result.data.map((row) => {
					const id = Number(row.id)
					if (!Number.isSafeInteger(id) || id <= 0 || ids.has(id))
						throw new Error('Invalid or duplicate public case')
					ids.add(id)
					return entry(`/case/${id}`, row.createTime)
				})
			}
			const slugs = new Set<string>()
			for (const row of result.data) {
				if (typeof row.slug !== 'string' || !row.slug.trim() || slugs.has(row.slug))
					throw new Error('Invalid or duplicate destination')
				slugs.add(row.slug)
			}
			const places = result.data.filter(row => String(row.description || '').trim())
			return places.length ? [entry('/destinations'), ...places.map(row => entry(`/destinations/${encodeURIComponent(String(row.slug))}`))] : []
		}
		const ids = new Set<number>()
		const entries: Entries = []
		const pageSize = 100
		let total: number | undefined
		for (let pageNo = 1; ; pageNo++) {
			const result = await api<{ code: number, data: { list: Row[], total: number } }>(path, { query: { pageNo, pageSize } })
			const page = result.data
			if (result.code !== 0 || !Array.isArray(page?.list) || !Number.isSafeInteger(page.total) || page.total < 0)
				throw new Error('Invalid public page')
			total ??= page.total
			if (total !== page.total || page.list.length !== Math.min(total - ids.size, pageSize))
				throw new Error('Incomplete public page')
			for (const row of page.list) {
				const id = Number(row.id)
				if (!Number.isSafeInteger(id) || id <= 0 || ids.has(id))
					throw new Error('Invalid or duplicate identifier')
				ids.add(id)
				if (canIndexTravel(section, row))
					entries.push(entry(`/${section === 'case' ? 'trips' : section}/${id}`, row.contentUpdatedAt || row.createTime))
			}
			if (ids.size === total)
				break
		}
		if (entries.length)
			entries.unshift(entry(`/${section}`))
		return entries
	}

	const results = await Promise.allSettled(sections.map(load))
	const now = Date.now()
	const paths = sections.map((section, index) => {
		const id = `${key}:${section}`
		const result = results[index]!
		const last = snapshots.get(id)
		if (result.status === 'fulfilled') {
			const entries = result.value
			if (last && last.entries.length !== entries.length)
				console.warn('[sitemap] directory size changed', section, last.entries.length, '->', entries.length)
			snapshots.set(id, { at: now, entries })
			return entries
		}
		console.warn('[sitemap] directory unavailable', section, 'last success', last?.at)
		return last && now - last.at < 300000 ? last.entries : undefined
	})
	if (paths.some(items => !items))
		throw new Error('Incomplete sitemap')
	const urls = [...['', '/custom', '/companion', '/full', '/privacy', '/terms', '/help', '/how-it-works'].map(path => entry(path)), ...(paths as Entries[]).flat()]
	if (new Set(urls.map(url => url.loc)).size !== urls.length || urls.length > 50000)
		throw new Error('Invalid URL set')
	return urls
}

export async function travelSitemap(event: H3Event) {
	setHeader(event, 'Cache-Control', 'no-store')
	const config = useRuntimeConfig(event)
	const tenant = String(config.public.tenantId)
	const key = JSON.stringify([config.apiTargetUrl, tenant, 'en-US'])
	let promise = running.get(key)
	if (!promise) {
		const api = $fetch.create({
			baseURL: `${config.apiTargetUrl}/app-api/`,
			headers: { 'tenant-id': tenant, 'Accept-Language': 'en' },
			timeout: 5000,
			retry: 0,
		})
		promise = refresh(key, api).finally(() => running.delete(key))
		running.set(key, promise)
	}
	try {
		return await promise
	}
	catch {
		setHeader(event, 'Retry-After', '60')
		throw createError({ statusCode: 503, statusMessage: 'Sitemap temporarily unavailable' })
	}
}

export function xmlMap(event: H3Event, name: 'urlset' | 'sitemapindex', body: string) {
	setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
	return `<?xml version="1.0" encoding="UTF-8"?>\n<${name} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</${name}>`
}

export function mapLocation(event: H3Event, path: string) {
	const domain = new URL(useRuntimeConfig(event).public.domain).origin
	return (domain + path).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
