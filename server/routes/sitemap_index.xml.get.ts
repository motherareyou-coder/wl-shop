import { mapLocation, xmlMap } from '../utils/travelSitemap'

export default defineEventHandler((event) => {
	return xmlMap(event, 'sitemapindex', `<sitemap><loc>${mapLocation(event, '/__sitemap__/en-US.xml')}</loc></sitemap>`)
})
