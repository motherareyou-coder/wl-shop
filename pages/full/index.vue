<script setup lang="ts">
defineOptions({ name: 'FullService' })
definePageMeta({
	layout: 'travel',
	title: 'Full Service',
})

// SEO
const route = useRoute()
const { domain } = useRuntimeConfig().public
useSEO({
	service: true,
	routeKey: 'full',
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Full Service', url: `${domain}${route.path}` },
	],
})

const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'full-service' })
</script>

<template>
	<IwService full />
</template>
