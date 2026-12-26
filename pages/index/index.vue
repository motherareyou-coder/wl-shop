<script setup lang="ts">
import AppTourAdvantage from './components/tour/AppTourAdvantage.vue'
import AppTourBanner from './components/tour/AppTourBanner.vue'
import AppTourCustom from './components/tour/AppTourCustom.vue'
import AppTourFaq from './components/tour/AppTourFaq.vue'
import AppTourPackages from './components/tour/AppTourPackages.vue'

defineOptions({ name: 'TourHome' })

definePageMeta({
	layout: 'travel',
})

const { domain } = useRuntimeConfig().public

const picks = await useDiscovery({ limit: 4 })

// SEO：首页核心关键词围绕「中国私人定制旅行」
useSEO({
	type: 'website',
	routeKey: 'home',
	breadcrumbs: [{ name: 'Home', url: domain }],
})
</script>

<template>
	<div class="tour-home">
		<AppTourBanner />
		<div class="iw-home">
			<AppTourAdvantage />
			<IwDestinationCards v-if="picks.destinations.length" :items="picks.destinations" />
			<AppTourPackages :trips="picks.trips" :story="picks.stories[0]" />
			<IwLocalHighlights :moment-ids="picks.momentIds.slice(0, 3)" :provider-ids="picks.providerIds" :guides="picks.guides" />
			<AppTourCustom />
			<AppTourFaq />
		</div>
	</div>
</template>

<style lang="scss" src="~/assets/css/iswink/home-body.scss"></style>
