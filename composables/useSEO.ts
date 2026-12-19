import { seoConfig } from '~/config/seo.config'
import type { Category, Product } from '~/types'

/** 评分：只有页面展示了真实评价时才允许输出，避免给搜索引擎假的评分数据 */
interface AggregateRating {
	ratingValue: number
	reviewCount: number
}

/** 文章类页面（文章 / 客户案例 / 陪侍师）喂给 Article 结构化数据的字段 */
interface ArticleSeo {
	headline: string
	author?: string
	/** 作者是否为机构（不传按 Person 处理） */
	authorIsOrganization?: boolean
	datePublished?: string | number
	dateModified?: string | number
	image?: string
}

/** 人员详情页（陪侍师）喂给 ProfilePage / Person 结构化数据的字段 */
interface ProfileSeo {
	name: string
	jobTitle?: string
	description?: string
	languages?: string[]
	/** 真实的头像地址；没有就不传，结构化数据里不会输出默认图 */
	avatar?: string
}

interface SEOOptions {
	routeKey?: string
	title?: string
	description?: string
	keywords?: string[]
	image?: string
	service?: boolean
	type?: 'website' | 'product' | 'article' | 'profile'
	price?: number
	currency?: string
	availability?: string
	brand?: string
	category?: string
	breadcrumbs?: Array<{ name: string, url: string }>
	noIndex?: boolean
	canonical?: string
	product?: Product
	categoryData?: Category
	searchQuery?: string
	article?: ArticleSeo
	aggregateRating?: AggregateRating
	profile?: ProfileSeo
}

type Schema = Record<string, any>

/** 时间（秒/毫秒时间戳或日期字符串）→ ISO 8601；无效时返回 undefined，宁可不写也不写错 */
function toIsoDate(value?: string | number): string | undefined {
	if (value === undefined || value === null || value === '')
		return undefined
	const raw = String(value).trim()
	const num = Number(raw)
	if (raw !== '' && Number.isFinite(num)) {
		// 后端 createTime 秒级、毫秒级时间戳都有，统一成毫秒
		const ms = num < 1e12 ? num * 1000 : num
		const fromNumber = new Date(ms)
		if (!Number.isNaN(fromNumber.getTime()))
			return fromNumber.toISOString()
	}
	// 日期字符串按北京时间解析：'YYYY-MM-DD HH:mm:ss' 和只有日期的 'YYYY-MM-DD' 两种
	const hasTime = raw.includes(' ')
	const fromDate = new Date(hasTime ? `${raw.replace(' ', 'T')}+08:00` : `${raw}T00:00:00+08:00`)
	return Number.isNaN(fromDate.getTime()) ? undefined : fromDate.toISOString()
}

/** 去掉对象里值为 undefined 的键，避免输出 "key": undefined */
function compact<T extends Schema>(obj: T): T {
	return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T
}

/** 清理标题：占位符没值时留下悬空的分隔符（如「商品名 - 」「 - 商城」），去掉首尾的分隔符和多余空白 */
function cleanTitle(title: string): string {
	return title
		.replace(/\s*[-–—|:]\s*$/, '')
		.replace(/^\s*[-–—|:]\s*/, '')
		.replace(/\s{2,}/g, ' ')
		.trim()
}

export function useSEO(options: SEOOptions = {}) {
	const { t, tm, locale } = useI18n()
	const route = useRoute()
	const {
		domain,
		siteName,
		defaultTitle,
		defaultDescription,
		defaultKeywords,
		defaultOgImage,
		siteLogo,
		organizationName,
		organizationUrl,
		facebookAppId,
		twitterHandle,
	} = useRuntimeConfig().public

	// 不收录页面：路由带语言前缀（/en/user/...），而 noIndexRoutes 里配的是不带前缀的路径，比对前先去掉前缀
	const shouldNoIndex = computed(() => {
		if (options.noIndex)
			return true
		const prefix = `/${locale.value}`
		const path = route.path.startsWith(`${prefix}/`) ? route.path.slice(prefix.length) : route.path
		return seoConfig.noIndexRoutes.some(rule => path === rule || path.startsWith(`${rule}/`))
	})

	const routeConfig = computed(() => {
		if (options.routeKey && seoConfig.customRoutes[options.routeKey]) {
			return seoConfig.customRoutes[options.routeKey]
		}
		return null
	})

	const title = computed(() => {
		if (options.title)
			return cleanTitle(options.title)
		if (options.routeKey && routeConfig.value?.title) {
			const configTitle = routeConfig.value.title
			if (options.categoryData)
				return cleanTitle(t(configTitle, { category: options.categoryData.name }))
			if (options.product)
				return cleanTitle(t(configTitle, { name: options.product.name, category: options.product.categoryName }))
			if (options.searchQuery)
				return cleanTitle(t(configTitle, { query: options.searchQuery }))
			// 没有分类 / 搜索词可填时（如商品列表未选分类）用兜底标题，避免输出带 {category} 字样或悬空分隔符的标题
			const rawTemplate = String(tm(configTitle))
			if (/\{\w+\}/.test(rawTemplate) && routeConfig.value.titleAll)
				return cleanTitle(t(routeConfig.value.titleAll))
			return cleanTitle(t(configTitle))
		}
		return defaultTitle
	})

	const description = computed(() => {
		if (options.description)
			return options.description
		if (options.routeKey && routeConfig.value?.description) {
			const configDesc = routeConfig.value.description
			if (options.product) {
				const productDesc = options.product.introduction || options.product.name
				return t(configDesc, {
					name: options.product.name,
					description: productDesc.substring(0, 160),
				})
			}
			if (options.categoryData) {
				return t(configDesc, { category: options.categoryData.name })
			}
			if (options.searchQuery) {
				return t(configDesc, { query: options.searchQuery })
			}
			return t(configDesc)
		}
		return defaultDescription
	})

	const keywords = computed(() => {
		if (options.keywords && options.keywords.length > 0) {
			return options.keywords.join(', ')
		}
		if (options.routeKey && routeConfig.value?.keywords) {
			const configKeywords = routeConfig.value.keywords
			if (options.product) {
				return [
					options.product.name,
					options.product.categoryName || '',
					...configKeywords.map(k => t(k)),
				].filter(Boolean).join(', ')
			}
			if (options.categoryData) {
				return [
					options.categoryData.name,
					...configKeywords.map(k => t(k)),
				].filter(Boolean).join(', ')
			}
			return configKeywords.map(k => t(k)).join(', ')
		}
		return defaultKeywords.join(', ')
	})

	const image = computed(() => {
		if (options.image)
			return options.image
		if (options.product?.picUrl)
			return options.product.picUrl
		return defaultOgImage
	})

	// 结构化数据里的图片只用页面真实拥有的图片，不回退到全站默认图：
	// 默认图地址可能并不存在，写进结构化数据等于给搜索引擎一个坏链接
	const schemaImage = computed(() => options.image || options.profile?.avatar || options.product?.picUrl || undefined)

	const canonical = computed(() => {
		if (options.canonical)
			return options.canonical
		return `${domain}${route.path.replace(/\/$/, '')}`
	})

	// 结构化数据：统一输出成一个 @graph。注意必须挂在 script 下 ——
	// 挂在 meta 下会被渲染成无效标签，整段结构化数据等于没输出
	const schemaGraph = computed<Schema[]>(() => {
		if (shouldNoIndex.value)
			return []

		const graph: Schema[] = []

		if (options.type === 'website') {
			// WebSite / WebPage 已由 nuxt-schema-org 模块自动输出，这里只补机构信息
			graph.push(compact({
				'@type': 'Organization',
				'@id': organizationUrl ? `${organizationUrl}/#organization` : undefined,
				'name': organizationName || siteName,
				'url': organizationUrl || domain,
				'logo': siteLogo || undefined,
			}))
		}

		if (options.service) {
			graph.push({
				'@type': 'Service',
				'@id': `${canonical.value}#service`,
				'name': title.value,
				'description': description.value,
				'url': canonical.value,
				'areaServed': { '@type': 'Country', 'name': 'China' },
				'provider': { '@type': 'Organization', '@id': `${organizationUrl || domain}/#organization`, 'name': organizationName || siteName, 'url': organizationUrl || domain },
			})
		}

		if (options.type === 'product' && options.product) {
			const rating = options.aggregateRating
			graph.push(compact({
				'@type': 'Product',
				'name': options.product.name,
				'description': description.value,
				'image': schemaImage.value,
				'brand': {
					'@type': 'Brand',
					'name': options.product.brandName || siteName,
				},
				'offers': {
					'@type': 'Offer',
					'price': (options.price || 0) / 100,
					'priceCurrency': options.currency === '$' ? 'USD' : options.currency || 'USD',
					'availability': options.availability || 'https://schema.org/InStock',
					'url': canonical.value,
				},
				'category': options.product.categoryName,
				'aggregateRating': rating && rating.reviewCount > 0
					? { '@type': 'AggregateRating', 'ratingValue': rating.ratingValue, 'reviewCount': rating.reviewCount }
					: undefined,
			}))
		}

		if (options.type === 'article') {
			const article = options.article
			const published = toIsoDate(article?.datePublished)
			graph.push(compact({
				'@type': 'Article',
				'headline': article?.headline || title.value,
				'description': description.value,
				'image': schemaImage.value,
				// 作者必须是真实署名；拿不到就不输出该字段
				'author': article?.author
					? { '@type': article.authorIsOrganization ? 'Organization' : 'Person', 'name': article.author }
					: undefined,
				'datePublished': published,
				'dateModified': toIsoDate(article?.dateModified) || published,
				'mainEntityOfPage': canonical.value,
				'inLanguage': locale.value,
			}))
		}

		if (options.type === 'profile' && options.profile) {
			const profile = options.profile
			graph.push({
				'@type': 'ProfilePage',
				'mainEntity': compact({
					'@type': 'Person',
					'name': profile.name,
					'jobTitle': profile.jobTitle,
					'description': profile.description,
					'image': schemaImage.value,
					'knowsLanguage': profile.languages?.length ? profile.languages : undefined,
				}),
			})
		}

		if (options.breadcrumbs && options.breadcrumbs.length > 0) {
			graph.push({
				'@type': 'BreadcrumbList',
				'itemListElement': options.breadcrumbs.map((item, index) => ({
					'@type': 'ListItem',
					'position': index + 1,
					'name': item.name,
					'item': item.url,
				})),
			})
		}

		return graph
	})

	// hreflang / canonical 由 app.vue 的 useLocaleHead 统一输出，这里不再重复声明
	useHead(() => ({
		title: title.value,
		...(schemaGraph.value.length
			? {
					script: [{
						type: 'application/ld+json',
						innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': schemaGraph.value }).replace(/</g, '\\u003C'),
					}],
				}
			: {}),
		meta: [
			{ name: 'description', content: description.value },
			{ name: 'keywords', content: keywords.value },
			{ name: 'author', content: siteName },
			{ name: 'robots', content: shouldNoIndex.value ? 'noindex, nofollow' : 'index, follow' },
			{ property: 'og:title', content: title.value },
			{ property: 'og:description', content: description.value },
			{ property: 'og:image', content: image.value },
			{ property: 'og:type', content: options.type === 'profile' ? 'profile' : (options.type || 'website') },
			{ property: 'og:site_name', content: siteName },
			{ name: 'twitter:card', content: 'summary_large_image' },
			{ name: 'twitter:site', content: twitterHandle },
			{ name: 'twitter:title', content: title.value },
			{ name: 'twitter:description', content: description.value },
			{ name: 'twitter:image', content: image.value },
			...(facebookAppId ? [{ property: 'fb:app_id', content: facebookAppId }] : []),
		].filter(meta => meta.content !== undefined && meta.content !== null && meta.content !== ''),
	}))
}
