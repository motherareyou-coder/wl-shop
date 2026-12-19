<script setup lang="ts">
import CustomBottomCta from './components/CustomBottomCta.vue'
import CustomCases from './components/CustomCases.vue'
import CustomFaq from './components/CustomFaq.vue'
import CustomFlow from './components/CustomFlow.vue'
import CustomHero from './components/CustomHero.vue'
import CustomPlanZone from './components/CustomPlanZone.vue'

definePageMeta({
	layout: 'travel',
	title: 'Custom Trip',
})

// SEO
const route = useRoute()
const { domain } = useRuntimeConfig().public
useSEO({
	service: true,
	routeKey: 'custom',
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Custom Trip', url: `${domain}${route.path}` },
	],
})

// 埋点
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'custom-trip' })
</script>

<template>
	<div class="custom-page">
		<!-- ① Hero 黑金大图（极简：主张 + 单 CTA + 一行数据背书） -->
		<CustomHero />

		<!-- ②③ 目的地横向卡片带 + 全宽表单（左核心 3 字段 / 右偏好面板，含 #custom-form 锚点） -->
		<CustomPlanZone />

		<!-- ④ Before/After 真实案例 -->
		<CustomCases />

		<!-- ⑤ 定制流程 4 步（深黑金横条，HowTo schema） -->
		<CustomFlow />

		<!-- ⑥ 常见问题（FAQPage schema） -->
		<CustomFaq />

		<!-- ⑦ 底部 CTA 黑金（回滚到表单） -->
		<CustomBottomCta />
	</div>
</template>

<style lang="scss">
/* 100vw 全宽突破（hero / 底部 CTA）会多出滚动条宽度，这里兜底截断，
   消除底部水平滚动条（同首页 .tour-home 的处理）。
   注意：必须用 clip 而非 hidden——hidden 会创建滚动容器，
   破坏后代 position:sticky */
.custom-page {
	width: 100%;
	overflow-x: hidden; /* 老浏览器兜底 */
	overflow-x: clip; /* 现代浏览器：截断溢出但不创建滚动容器 */
}

/* 晕动症友好：用户系统开启"减少动态效果"时关闭本页动画/过渡 */
@media (prefers-reduced-motion: reduce) {
	.custom-page *,
	.custom-page *::before,
	.custom-page *::after {
		animation-duration: 0.01ms !important;
		animation-iteration-count: 1 !important;
		transition-duration: 0.01ms !important;
		scroll-behavior: auto !important;
	}
}
</style>
