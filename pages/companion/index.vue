<script setup lang="ts">
defineOptions({ name: 'CompanionService' })
definePageMeta({
	layout: 'travel',
	title: 'Companion Service',
})

// SEO
const route = useRoute()
const { domain } = useRuntimeConfig().public
useSEO({
	service: true,
	routeKey: 'companion',
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Companion Service', url: `${domain}${route.path}` },
	],
})

const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'companion-service' })
</script>

<template>
	<IwService />
</template>
