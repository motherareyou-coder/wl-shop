export interface SEOConfig {
	siteName: string
	siteUrl: string
	defaultTitle: string
	defaultDescription: string
	defaultKeywords: string[]
	defaultImage: string
	siteLogo: string
	social: {
		facebook?: {
			appId?: string
		}
		twitter?: {
			handle?: string
		}
	}
	organization: {
		name: string
		url: string
		logo: string
	}
	noIndexRoutes: string[]
	customRoutes: {
		[key: string]: {
			title?: string
			/** 没有分类 / 搜索词可填入 title 占位符时使用的兜底标题（i18n key） */
			titleAll?: string
			description?: string
			keywords?: string[]
			image?: string
			priority?: number
			changeFreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
		}
	}
}

export const seoConfig: SEOConfig = {
	siteName: process.env.NUXT_SITE_NAME || 'iswink',
	siteUrl: process.env.DOMAIN_URL || 'https://www.iswink.com',
	defaultTitle: process.env.NUXT_APP_TITLE_SUFFIX || 'iswink - Surprise Gifts for Love',
	defaultDescription: process.env.NUXT_DEFAULT_DESCRIPTION || 'Discover unique surprise gifts at iswink.',
	defaultKeywords: process.env.NUXT_DEFAULT_KEYWORDS?.split(',') || [
		'surprise gifts',
		'love gifts',
		'relationship gifts',
	],
	defaultImage: process.env.NUXT_DEFAULT_OG_IMAGE || '',
	siteLogo: process.env.NUXT_SITE_LOGO || '',
	social: {
		facebook: {
			appId: process.env.NUXT_FACEBOOK_APP_ID || '',
		},
		twitter: {
			handle: process.env.NUXT_TWITTER_HANDLE || '',
		},
	},
	organization: {
		name: process.env.NUXT_ORGANIZATION_NAME || 'iswink',
		url: process.env.NUXT_ORGANIZATION_URL || 'https://www.iswink.com',
		logo: process.env.NUXT_SITE_LOGO || '',
	},
	// 不收录的页面（路径不带语言前缀）。新增时同步 nuxt.config.ts 的 robots.disallow + sitemap.exclude
	noIndexRoutes: [
		'/user',
		'/login',
		'/register',
		'/checkout',
		'/cart',
		'/admin',
		// 订单分享页：每个订单一个地址，属于私人内容
		'/share',
		'/forgetPassword',
		// 以下营销页暂无真实数据，是空壳页，待有数据后再开放收录
		'/seckill',
		'/combination',
		'/bargin',
		'/coupon',
		// 套餐页仍是中文静态占位数据，翻译并核实前不收录
		'/packages',
		// 商城暂停（2026-12 决策）：没有在售商品，商品列表和详情页不收录；恢复商城时删掉这两行
		'/product-list',
		'/product',
	],
	customRoutes: {
		home: {
			title: 'seo.home.title',
			description: 'seo.home.description',
			keywords: ['seo.home.keyword1', 'seo.home.keyword2', 'seo.home.keyword3'],
			priority: 1.0,
			changeFreq: 'daily',
		},
		productList: {
			title: 'seo.productList.title',
			description: 'seo.productList.description',
			keywords: ['seo.productList.keyword1', 'seo.productList.keyword2'],
			priority: 0.9,
			changeFreq: 'daily',
		},
		productDetail: {
			title: 'seo.productDetail.title',
			description: 'seo.productDetail.description',
			keywords: ['seo.productDetail.keyword1', 'seo.productDetail.keyword2'],
			priority: 0.8,
			changeFreq: 'weekly',
		},
		articleList: {
			title: 'seo.articleList.title',
			description: 'seo.articleList.description',
			keywords: ['seo.articleList.keyword1', 'seo.articleList.keyword2'],
			priority: 0.7,
			changeFreq: 'weekly',
		},
		articleDetail: {
			title: 'seo.articleDetail.title',
			description: 'seo.articleDetail.description',
			keywords: ['seo.articleDetail.keyword1', 'seo.articleDetail.keyword2'],
			priority: 0.6,
			changeFreq: 'monthly',
		},
		caseList: {
			title: 'seo.caseList.title',
			description: 'seo.caseList.description',
			keywords: ['seo.caseList.keyword1', 'seo.caseList.keyword2'],
			priority: 0.7,
			changeFreq: 'weekly',
		},
		staffList: {
			title: 'seo.staffList.title',
			description: 'seo.staffList.description',
			keywords: ['seo.staffList.keyword1', 'seo.staffList.keyword2'],
			priority: 0.7,
			changeFreq: 'weekly',
		},
		seckill: {
			title: 'seo.seckill.title',
			description: 'seo.seckill.description',
			keywords: ['seo.seckill.keyword1', 'seo.seckill.keyword2'],
			priority: 0.7,
			changeFreq: 'daily',
		},
		combination: {
			title: 'seo.combination.title',
			description: 'seo.combination.description',
			keywords: ['seo.combination.keyword1', 'seo.combination.keyword2'],
			priority: 0.7,
			changeFreq: 'daily',
		},
		custom: {
			title: 'seo.custom.title',
			description: 'seo.custom.description',
			keywords: ['seo.custom.keyword1', 'seo.custom.keyword2'],
			priority: 0.8,
			changeFreq: 'weekly',
		},
		companion: {
			title: 'seo.companion.title',
			description: 'seo.companion.description',
			keywords: ['seo.companion.keyword1', 'seo.companion.keyword2'],
			priority: 0.8,
			changeFreq: 'weekly',
		},
		full: {
			title: 'seo.full.title',
			description: 'seo.full.description',
			keywords: ['seo.full.keyword1', 'seo.full.keyword2'],
			priority: 0.8,
			changeFreq: 'weekly',
		},
		packages: {
			title: 'seo.packages.title',
			description: 'seo.packages.description',
			keywords: ['seo.packages.keyword1', 'seo.packages.keyword2'],
			priority: 0.7,
			changeFreq: 'weekly',
		},
		coupon: {
			title: 'seo.coupon.title',
			description: 'seo.coupon.description',
			keywords: ['seo.coupon.keyword1', 'seo.coupon.keyword2'],
			priority: 0.5,
			changeFreq: 'weekly',
		},
	},
}
