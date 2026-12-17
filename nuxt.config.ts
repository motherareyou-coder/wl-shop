import process from 'node:process'

// https://nuxt.com/docs/api/configuration/nuxt-config
console.log('🔍 环境变量检查:')
console.log('NUXT_API_TARGET_URL:', process.env.NUXT_API_TARGET_URL)
console.log('DOMAIN_URL:', process.env.DOMAIN_URL)
console.log('NODE_ENV:', process.env.NODE_ENV)

// sitemap 条目：站点只服务英语客户，所有可收录页面都在 /en 下。
// _sitemap 必须与 SEO 模块给英文语言起的分表名一致（取的是 i18n 的 iso：en-US），否则条目会被丢弃
function buildEntry(loc: string, priority: number, lastmod?: string) {
	return {
		loc,
		_sitemap: 'en-US',
		...(lastmod ? { lastmod } : {}),
		changefreq: 'weekly' as const,
		priority,
	}
}

// pages/ 目录下的 components/*.vue 是页面私有组件，*.ts 是工具模块，都不是页面。
// Nuxt 默认会把 pages 下的 .vue / .ts 全部注册成路由（实测多出 60 多个空页面并进了 sitemap），这里统一剔除
function pruneNonPageRoutes(pages: any[]): any[] {
	const isRealPage = (page: any) => Boolean(page.file && page.file.endsWith('.vue') && !/[/\\]components[/\\]/.test(page.file))
	return pages
		.filter(isRealPage)
		.map(page => (page.children?.length ? { ...page, children: pruneNonPageRoutes(page.children) } : page))
}

// 环境变量里的 JSON：解析失败时用默认值，不让一个写错的变量把站点启动搞挂
function parseJsonEnv(raw: string | undefined, fallback: any) {
	if (!raw)
		return fallback
	try {
		return JSON.parse(raw)
	}
	catch {
		return fallback
	}
}

export default defineNuxtConfig({
	compatibilityDate: '2024-04-03',
	devtools: { enabled: process.env.DEBUG === 'true' },
	// ssr: process.env.NODE_ENV === 'production',
	// 开发环境检查seo时开启
	ssr: process.env.ENABLE_SSR === 'true',
	// build: {
	// 	analyze: {
	// 		filename: 'static.html'
	// 	}
	// },
	app: {
		head: {
			// 兜底标题不带品牌名：SEO 模块会自动追加「| iswink」
			title: process.env.NUXT_APP_TITLE || 'Private China Tours & Travel Companion Service',
			charset: 'utf-8',
			viewport:
				'width=device-width,initial-scale=1,maximum-scale=1,minimum-scale=1,user-scalable=no',
			meta: [
				{
					name: 'keywords',
					content: process.env.NUXT_DEFAULT_KEYWORDS || 'private China tours, custom China trip, China travel companion, private guide China, China trip planner',
				},
				{
					name: 'description',
					content: process.env.NUXT_DEFAULT_DESCRIPTION || 'Plan a private custom trip in China with iswink. A dedicated planner designs your itinerary, and a vetted travel companion hosts you on the ground.',
				},
				{ name: 'author', content: process.env.NUXT_SITE_NAME || 'iswink' },
				// robots 不在这里全局声明：全局 index,follow 会让 404 页、测试页也被判定为可收录，由各页面 + nuxt-robots 按需输出
			],
			// 站点图标：品牌图形「线路 w」（文件在 public/，由 scripts/build-brand-assets.mjs
			// 按 components/BrandLogo/ 里的数据生成，不要手改这些文件）。
			// 浏览器标签页图标是透明底、只有图形；favicon.svg 是矢量版，深色标签栏上会自动换成浅色线，支持它的浏览器优先用它。
			// 手机主屏图标（apple-touch-icon）是同一个图形垫在白底上：iOS 不支持透明底，透明处会变成黑色，圆角由 iOS 自己裁。
			// 没有显式声明时浏览器只会去拿 /favicon.ico，高清屏和苹果设备拿不到合适的那一档
			link: [
				{ rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
				{ rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
				{ rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
				{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
				{ rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
			],
			// Critical CSS：内联 Header 关键布局规则，避免刷新时菜单从"小"变"大"的跳变
			// 注意：只覆盖首屏就可见的导航布局（flex/margin/padding/font-size），
			// 不做全局 reset、不加 !important，避免造成换行
			style: [
				{
					innerHTML: `body{font-family:"MiSans Latin",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}.site-header .site-header__navigation{align-items:center;box-sizing:border-box;display:flex;height:var(--header-height,56px);justify-content:space-between;margin:0 auto}.site-header .site-header__navigation .navigation__group{display:flex;align-items:center;height:100%;list-style:none;margin:0;padding:0}.site-header .site-header__navigation .navigation__item{display:flex;align-items:center;height:100%;list-style:none}.site-header .site-header__navigation .navigation__item .navigation__link{display:flex;align-items:center;font-size:16px;height:100%;padding:0 8px;white-space:nowrap}@media screen and (min-width:1025px) and (max-width:1440px){.site-header .site-header__navigation .navigation__item{margin:0 8px}}@media screen and (min-width:1441px){.site-header .site-header__navigation .navigation__item{margin:0 16px}}`,
				},
			],
		},
	},
	// 样式一律走外链文件（可被浏览器缓存）。默认的 inlineStyles 会把全局样式（含整套 Element 主题，约 530KB）
	// 内联进每个页面的 HTML，实测首页 HTML 因此达到 930KB
	features: {
		inlineStyles: false,
	},
	hooks: {
		'pages:extend': (pages: any[]) => {
			const kept = pruneNonPageRoutes(pages)
			pages.splice(0, pages.length, ...kept)
		},
	},
	modules: [
		'@nuxtjs/i18n',
		'@vueuse/nuxt',
		'@pinia/nuxt',
		'pinia-plugin-persistedstate/nuxt',
		'@nuxt/ui',
		'@nuxt/icon',
		'@element-plus/nuxt',
		'dayjs-nuxt',
		'@nuxtjs/seo',
		'nuxt-gtag',
		'@nuxt/image',
	],
	gtag: {
		// id: 'G-80R453F43Q', // 替换为你的 Google Analytics ID
		id: 'G-80R453F43Q',
		// 关键异步参数
		loadingStrategy: 'async', // 启用模块级异步加载[1](@ref)
	},
	robots: {
		// 允许被哪个搜索引擎抓取
		userAgent: '*',
		// 配置 robots.txt
		allow: '/',
		// 不允许抓取的页面（与 seoConfig.noIndexRoutes、sitemap.exclude 三处保持一致）
		disallow: [
			'/admin',
			'/components',
			'/user',
			'/login',
			'/share',
			'/forgetPassword',
			// 以下营销页暂无真实数据，属于空壳页，待有数据后再开放收录
			'/seckill',
			'/combination',
			'/bargin',
			'/coupon',
			// 商城暂停（2026-12 决策）：没有在售商品，商品列表和详情页不收录；恢复商城时删掉这两行
			'/product-list',
			'/product',
			// 设计稿预览页（仅本地开发用，生产环境同样会跳回首页）
			'/design-preview',
		],
	},
	sitemap: {
		// 开发环境不生成 sitemap，加快启动速度
		enabled: process.env.NODE_ENV === 'production',
		gzip: true,
		// 配置 sitemap
		hostname: process.env.DOMAIN_URL,
		// 新内容发布后最迟 1 小时进 sitemap（旧写法 cacheTime 不是本模块的参数，等于没设）
		cacheMaxAgeSeconds: 3600,
		exclude: [
			'/components/**',
			'/**/components/**',
			'/admin/**',
			'/user/**',
			'/login/**',
			'/share/**',
			'/forgetPassword/**',
			// 营销页暂无真实数据
			'/seckill/**',
			'/combination/**',
			'/bargin/**',
			'/coupon/**',
			// 套餐页仍是中文静态占位数据，翻译并核实前不进 sitemap
			'/packages/**',
			// 商城暂停：没有在售商品，商品列表和详情页不进 sitemap
			'/product-list/**',
			'/product/**',
			// 攻略列表页在还没有已发布攻略时是空态 + noindex，先不进 sitemap；
			// 有已发布攻略后由下面 urls 里的代码按同样优先级加回来（只排除列表页本身，不影响 /en/articles/[id]）
			'/en/articles',
		],
		// 只列「对外可见、内容真实」的页面：
		// - 商品：只取上架商品（get-spu-all-id 会把已下架的也返回）
		// - lastmod 用接口返回的真实创建时间，拿不到就不写（写「此刻」等于给搜索引擎假信息）
		// - priority 分级：详情页 0.7，不再全部填 1
		urls: async () => {
			try {
				const apiTargetUrl = process.env.NUXT_API_TARGET_URL
				const tenantId = process.env.NUXT_PUBLIC_TENANT_ID
				const fetchList = async (endpoint: string): Promise<Array<Record<string, any>>> => {
					try {
						// 必须带 /app-api 前缀：不带前缀时后端返回「未登录」(code 401)，
						// 旧代码就是这么漏掉前缀的，结果 sitemap 里从来没有过商品和文章
						const res = await fetch(`${apiTargetUrl}/app-api${endpoint}`, {
							headers: { 'tenant-id': `${tenantId}` },
						}).then(r => r.json())
						return res?.code === 0 ? (res.data?.list || []) : []
					}
					catch (e: any) {
						console.error('【Sitemap】接口错误:', endpoint, e?.message)
						return []
					}
				}
				const pageSize = 100
				// 只取 /articles/[id] 实际会渲染的旅行攻略（promotion/mall-article）：
				// 旧的 promotion/article 是商城积分 / 会员说明，攻略页已不再读取，id 还会和新文章重叠
				const [mallArticles, cases, staff] = await Promise.all([
					fetchList(`/promotion/mall-article/page?pageNo=1&pageSize=${pageSize}`),
					fetchList(`/promotion/case-share/page?pageNo=1&pageSize=${pageSize}`),
					fetchList(`/member/service-provider/public-page?pageNo=1&pageSize=${pageSize}`),
				])
				const toIso = (ms?: number | string) => {
					const time = new Date(ms as any).getTime()
					return Number.isNaN(time) ? undefined : new Date(time).toISOString()
				}
				// 正文少于 300 个字符的空壳文章不进 sitemap
				const publishedArticles = mallArticles.filter((a: any) => {
					const textLength = String(a.content || '').replace(/<[^>]+>/g, '').trim().length
					return textLength >= 300
				})

				// 商城暂停期间没有商品页；恢复商城时把 /en/product/{id} 加回来
				return [
					// 攻略列表页：有已发布攻略才收录（静态路由已在 exclude 里排除，这里按需加回）
					...(publishedArticles.length ? [buildEntry('/en/articles', 0.8)] : []),
					...publishedArticles.map((a: any) => buildEntry(`/en/articles/${a.id}`, 0.7, toIso(a.createTime))),
					...cases.map((c: any) => buildEntry(`/en/case/${c.id}`, 0.7, toIso(c.updateTime || c.createTime))),
					...staff.map((s: any) => buildEntry(`/en/staff/${s.id}`, 0.7, toIso(s.createTime))),
				]
			}
			catch (e) {
				console.error('Sitemap generation error:', e)
				return []
			}
		},
	},
	imports: {
		presets: [
			{
				from: 'lodash-es',
				imports: ['cloneDeep'],
			},
		],
	},
	// @nuxt/ui
	colorMode: {
		preference: 'light',
	},
	image: {
		domains: ['www.iswink.com', 'api.iswink.com'],
		presets: {
			avatar: {
				width: 50,
				height: 50,
				format: 'webp',
			},
			thumbnail: {
				width: 200,
				height: 200,
				format: 'webp',
			},
			product: {
				width: 400,
				height: 400,
				format: 'webp',
			},
			banner: {
				width: 1200,
				height: 400,
				format: 'webp',
			},
		},
	},
	dayjs: {
		locales: ['en', 'zh'],
		plugins: ['relativeTime', 'utc', 'timezone', 'duration'],
		// defaultLocale: 'zh',
		defaultLocale: 'en',
	},
	i18n: {
		seo: true, // 启用自动 hreflang
		defaultLocale: 'en',
		baseUrl: process.env.DOMAIN_URL, // 启用自动 hreflang 路由生成绝对路径
		vueI18n: './locales/i18n.config.ts',
		detectBrowserLanguage: {
			useCookie: false,
			alwaysRedirect: false,
		},
		// 2026-12 决策：站点只服务英语客户，只开放英文路由（zh.ts 语言包保留，日后需要中文站时把下面注释的 zh 配置放开，
		// 同时放开 locales/i18n.config.ts 里的 zh 与 nitro.routeRules 里 /zh/** 的 301）
		locales: [
			// {
			// 	name: '简体中文',
			// 	code: 'zh',
			// 	iso: 'zh-CN',
			// 	language: 'zh-CN',
			// },
			{
				// 英语
				name: 'English',
				code: 'en',
				iso: 'en-US',
				language: 'en-US',
				// file: './locales/en.ts',
			},
			// ,{
			//     // 葡萄牙语
			//     name: 'Portuguese',
			//     code: 'pt',
			//     iso: 'pt-PT',
			//     language: 'pt-PT',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 俄语
			//     name: 'Русский',
			//     code: 'ru',
			//     iso: 'ru-RU',
			//     language: 'ru-RU',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 希腊语
			//     name: 'Ελληνικά',
			//     code: 'el',
			//     iso: 'el-GR',
			//     language: 'el-GR',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 法语
			//     name: 'Français',
			//     code: 'fr',
			//     iso: 'fr-FR',
			//     language: 'fr-FR',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 西班牙语
			//     name: 'Español',
			//     code: 'es',
			//     iso: 'es-ES',
			//     language: 'es-ES',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 德语
			//     name: 'Deutsch',
			//     code: 'de',
			//     iso: 'de-DE',
			//     language: 'de-DE',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 意大利语
			//     name: 'Italiano',
			//     code: 'it',
			//     iso: 'it-IT',
			//     language: 'it-IT',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 波兰语
			//     name: 'Polski',
			//     code: 'pl',
			//     iso: 'pl-PL',
			//     language: 'pl-pl',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 阿拉伯语
			//     name: 'العربية',
			//     code: 'ar',
			//     iso: 'ar-SA',
			//     language: 'ar-SA',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 土耳其语
			//     name: 'Türkçe',
			//     code: 'tr',
			//     iso: 'tr-TR',
			//     language: 'tr-TR',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 日语
			//     name: '日本語',
			//     code: 'ja',
			//     iso: 'ja-JP',
			//     language: 'ja-JP',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 印尼语
			//     name: 'Bahasa Indonesia',
			//     code: 'id',
			//     iso: 'id-ID',
			//     language: 'id-ID',
			//     // file: './locales/en.ts',
			// },
			// {
			//     // 瑞典语
			//     name: 'Svenska',
			//     code: 'sv',
			//     iso: 'sv-SE',
			//     language: 'sv-SE',
			//     // file: './locales/en.ts',
			// },
		],
		strategy: 'prefix',
	},

	css: ['@/assets/css/index.scss', '@/assets/css/iswink/tokens.css', '@/assets/css/iswink/components.css'],

	icon: {
		class: 'svg-icon',
		mode: 'svg', // SVG | CSS
		customCollections: [
			{
				prefix: 'icon',
				dir: './assets/icons',
			},
		],
	},
	vite: {
		optimizeDeps: {
			include: ['vue', 'vue-router', 'pinia'], // Pre-bundle common dependencies
		},
		build: {
			minify: 'esbuild', // Use esbuild for faster minification
			target: 'esnext', // Use modern JavaScript
			rollupOptions: {
				output: {
					manualChunks: (id) => {
						if (id.includes('node_modules')) {
							if (id.includes('element-plus')) {
								return 'element-plus'
							}
							else if (id.includes('swiper')) {
								return 'swiper'
							}
							else if (id.includes('lodash')) {
								return 'lodash'
							}
							else if (id.includes('dayjs')) {
								return 'dayjs'
							}
						}
					},
				},
			},
		},
		css: {
			preprocessorOptions: {
				scss: {
					additionalData: `@use "@/assets/css/element.scss" as *;`,
				},
			},
		},
		// build: {
		//     rollupOptions: {
		//         output: {
		//             manualChunks: (id) => {
		//                 if (id.includes('element-plugin')) {
		//                     return 'componentUi'
		//                 } else if (id.includes('axios')) {
		//                     return 'axios'
		//                 } else if (id.includes('lodash')) {
		//                     return 'lodash'
		//                 }
		//             },
		//         },
		//     },
		// },
		server: {
			proxy: {
				'/api': {
					// target: 'https://api.iswink.com',
					// target: 'http://122.190.56.101:6060/shop-server',
					target: process.env.NUXT_API_TARGET_URL,
					// target: 'http://10.10.10.17:48080',
					// target: 'http://192.168.1.3:48080',
					changeOrigin: true,
					rewrite: path => path.replace('api', 'app-api'),
				},
			},
		},
	},
	runtimeConfig: {
		// public中的键也可以在客户端使用
		public: {
			// API 请求基础路径 - 统一使用相对路径，走 Nitro Proxy
			// SSR模式下走 /app-api (nitro.routeRules代理)，非SSR模式走 /api (vite.server.proxy代理)
			apiBaseProxyPath: process.env.ENABLE_SSR === 'true' ? (process.env.NUXT_API_PROXY_PATH || '/app-api') : '/api',
			tenantId: process.env.NUXT_PUBLIC_TENANT_ID || '1',
			currency: process.env.NUXT_PUBLIC_CURRENCY || '$',
			domain: process.env.DOMAIN_URL || '',
			shortDomain: process.env.DOMAIN || '',
			kefuWsUrl: process.env.NUXT_PUBLIC_KEFU_WS_URL || '',
			// SEO配置
			siteName: process.env.NUXT_SITE_NAME || '',
			siteSlogan: process.env.NUXT_SITE_SLOGAN || '',
			defaultTitle: process.env.NUXT_APP_TITLE_SUFFIX || '',
			defaultDescription: process.env.NUXT_DEFAULT_DESCRIPTION || '',
			defaultKeywords: process.env.NUXT_DEFAULT_KEYWORDS?.split(',') || [],
			defaultOgImage: process.env.NUXT_DEFAULT_OG_IMAGE || '',
			siteLogo: process.env.NUXT_SITE_LOGO || '',
			organizationName: process.env.NUXT_ORGANIZATION_NAME || '',
			organizationUrl: process.env.NUXT_ORGANIZATION_URL || '',
			facebookAppId: process.env.NUXT_FACEBOOK_APP_ID || '',
			twitterHandle: process.env.NUXT_TWITTER_HANDLE || '',
			// 社交账号主页，JSON 格式，如 {"facebook":"https://www.facebook.com/你的主页"}。
			// 页脚只显示这里真实配置了的账号，没配置就不显示社交图标（不挂平台首页冒充官方账号）
			socialLinks: parseJsonEnv(process.env.NUXT_PUBLIC_SOCIAL_LINKS, {}),
			// 品牌图形临时换一套配色（名字要在 components/BrandLogo/brand-mark.json 的 palettes 里）。
			// 只用于本地预览时对比几种配色（几个端口各开一种），不配置就用那份文件里的 defaultVariant
			logoVariant: '',
			// 同上，临时换一种图形（名字要在 components/BrandLogo/shape.mjs 的 SHAPES 里），不配置就用 defaultShape
			logoShape: '',
		},
	},
	nitro: {
		// 开启gzip压缩
		compressPublicAssets: true,
		// 配置缓存策略
		routeRules: {
			// 生产环境使用 routeRules
			'/app-api/**': {
				proxy: `${process.env.NUXT_API_TARGET_URL}/app-api/**`,
			},
			// 中文路由已关闭：旧的 /zh 地址一律 301 到对应的英文地址，保留已有权重、避免出现 404
			'/zh/**': {
				redirect: { to: '/en/**', statusCode: 301 },
			},
			'/zh': {
				redirect: { to: '/en', statusCode: 301 },
			},
			// 套餐页（/packages）目前还是中文静态占位数据，翻译并核实前临时跳到定制页，
			// 避免英文访客从首页点进去看到中文页。套餐页内容定稿后删掉这两条即可恢复
			'/en/packages/**': {
				redirect: { to: '/en/custom', statusCode: 302 },
			},
			'/en/packages': {
				redirect: { to: '/en/custom', statusCode: 302 },
			},
			// 设计稿预览页（public/design-preview/*.html）只在本地开发时用来对比方案，
			// 不该跟着生产构建对外发布：生产环境一律跳回首页
			...(process.env.NODE_ENV === 'production' ? { '/design-preview/**': { redirect: { to: '/en', statusCode: 301 } } } : {}),
			// sitemap 优先级分级（SEO 模块会把 routeRules.sitemap 合并进 sitemap 条目）
			'/en': { sitemap: { priority: 1, changefreq: 'daily' } },
			'/en/custom': { sitemap: { priority: 0.9, changefreq: 'weekly' } },
			'/en/companion': { sitemap: { priority: 0.9, changefreq: 'weekly' } },
			'/en/full': { sitemap: { priority: 0.9, changefreq: 'weekly' } },
			'/en/case': { sitemap: { priority: 0.8, changefreq: 'weekly' } },
			'/en/staff': { sitemap: { priority: 0.8, changefreq: 'weekly' } },
			// /en/articles 列表页不在这里配：它按「是否有已发布攻略」由 sitemap.urls 动态加入（优先级 0.8）
			// 静态资源缓存
			'/**/*.{js,css,svg,png,jpg,jpeg,webp}': {
				headers: {
					'Cache-Control': 'max-age=31536000, immutable',
				},
			},
		},
	},
})
