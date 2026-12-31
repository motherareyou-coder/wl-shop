import { mapLocation, travelSitemap, xmlMap } from '../../utils/travelSitemap'

export default defineEventHandler(async (event) => {
	const entries = await travelSitemap(event)
	return xmlMap(event, 'urlset', entries.map(({ loc, lastmod }) => {
		const url = mapLocation(event, loc)
		const links = ['en', 'en-US', 'x-default'].map(lang => `<xhtml:link rel="alternate" hreflang="${lang}" href="${url}"/>`)
		return `<url><loc>${url}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${links.join('')}</url>`
	}).join('\n'))
})
