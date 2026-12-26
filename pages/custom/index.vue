<script setup lang="ts">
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
	<CustomPlanZone />
</template>
