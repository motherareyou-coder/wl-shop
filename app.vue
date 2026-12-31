<script setup lang="ts">
import en from 'element-plus/es/locale/lang/en'
import zh from 'element-plus/es/locale/lang/zh-cn'
import { isPrivateSearchPath } from '~/config/seo.config'

const route = useRoute()
const { $turnstileChallenge } = useNuxtApp()
watch(() => route.fullPath, () => $turnstileChallenge.value?.finish())
const { t, locale } = useI18n()
const { defaultDescription, defaultOgImage } = useRuntimeConfig().public

// 页面文案（宣传口径、服务起价）来自后台：先取回并覆盖语言包，后面所有页面和标题用的就是后台的值
await useSiteTexts()

const head = useLocaleHead({
	addDirAttribute: true,
	identifierAttribute: 'id',
	addSeoAttributes: true,
})
// SEO 模块已经按 property 写入 og:url 和 og:locale。带 id 再渲染一遍会绕过 Unhead 去重。
const pageQuery = computed(() => guidePageQuery(route.path, route.query.page))
const alternateMeta = computed(() => head.value.meta?.filter(meta => meta.property !== 'og:url' && meta.property !== 'og:locale'))

// 不收录页面的全局兜底：没有调用 useSEO 的页面（登录、找回密码、营销页等）也要输出 noindex。
// 路由带语言前缀（/en/user/...），noIndexRoutes 里配的是不带前缀的路径，比对前先去掉前缀
const isNoIndex = computed(() => {
	const path = route.path.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '/'
	return isPrivateSearchPath(path)
})

// 路由元信息里带 title 的页面（用户中心等）用它在语言包里的文案兜底；
// 其余页面的标题由各页面通过 useSEO 设置。这里不再拼接 appTitle：
// SEO 模块会自动在标题后追加「| wink」，再拼一次就会出现重复品牌名
const routeTitle = route.meta.title ? t(route.meta.title as string) : ''

useSeoMeta({
	// 全站兜底：页面自己设置了 description / og:image 时以页面为准
	description: defaultDescription,
	ogDescription: defaultDescription,
	ogTitle: routeTitle || undefined,
	ogLocale: () => head.value.meta?.find(meta => meta.property === 'og:locale')?.content || locale.value,
	ogImage: defaultOgImage || undefined,
	twitterCard: 'summary_large_image',
})

useHead({
	meta: [{ name: 'robots', content: () => (isNoIndex.value ? 'noindex, nofollow' : 'index, follow') }],
})

if (routeTitle)
	useHead({ title: routeTitle })

useAppStore()
</script>

<template>
	<Html :lang="head.htmlAttrs.lang" :dir="head.htmlAttrs.dir">
		<Head>
			<!-- 标题由各页面的 useSEO / useHead 设置（见上方 script） -->
			<template v-for="link in head.link" :key="link.id">
				<Link
					:id="link.id"
					:rel="link.rel"
					:href="pageQuery ? (link.href || '/').split('?')[0] + pageQuery : link.href || '/'"
					:hreflang="link.hreflang"
				/>
			</template>
			<template v-for="meta in alternateMeta" :key="meta.id">
				<Meta
					:id="meta.id"
					:property="meta.property"
					:content="meta.content"
				/>
			</template>
		</Head>
		<Body>
			<svg height="0" width="0" style="display:block">
				<defs>
					<path id="svgBasePath" d="M0.5,0 C0.33401568541666665,0 0.1981686275,0.010623529416666666 0.103860784375,0.104845098125 C0.0095745098125,0.19905294124999998 0,0.334686275 0,0.500486275 C0,0.6662843145833334 0.0095745098125,0.801986275 0.10389999999999999,0.8962098041666667 C0.19821176479166666,0.9904627458333333 0.3340294125,1 0.5,1 C0.6659666666666667,1 0.801786275,0.9904627458333333 0.8961,0.8962098041666667 C0.99040784375,0.8019588229166666 1,0.6662843145833334 1,0.500486275 C1,0.33447451041666665 0.9902980395833333,0.19868627458333332 0.8957725499999999,0.10447843145833334 C0.8014196083333333,0.0104960784375 0.6657705875000001,0 0.5,0 Z" />
					<clipPath id="svgClipPath" clipPathUnits="objectBoundingBox">
						<use xlink:href="#svgBasePath" />
					</clipPath>
				</defs>
			</svg>
			<el-config-provider :locale="{ en, zh }[locale]" namespace="mi">
				<NuxtLayout>
					<NuxtPage />
				</NuxtLayout>
				<IwTurnstile v-if="$turnstileChallenge" :challenge="$turnstileChallenge" />
			</el-config-provider>
		</Body>
	</Html>
</template>
