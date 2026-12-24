<script setup lang="ts">
import AppTourAdvantage from './components/tour/AppTourAdvantage.vue'
import AppTourBanner from './components/tour/AppTourBanner.vue'
import AppTourCompanion from './components/tour/AppTourCompanion.vue'
import AppTourCustom from './components/tour/AppTourCustom.vue'
import AppTourFaq from './components/tour/AppTourFaq.vue'
import AppTourFloatCta from './components/tour/AppTourFloatCta.vue'
import AppTourGuide from './components/tour/AppTourGuide.vue'
import AppTourPackages from './components/tour/AppTourPackages.vue'
import AppTourShopEntry from './components/tour/AppTourShopEntry.vue'

defineOptions({ name: 'TourHome' })

definePageMeta({
	layout: 'travel',
})

const { domain, shopEntryEnabled } = useRuntimeConfig().public

const picks = await useDiscovery({ limit: 6 })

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
		<AppTourAdvantage />
		<IwSection v-if="picks.destinations.length" :title="$t('wink.destinations')" :action="$t('wink.allPlaces')" :to="$path('/destinations')">
			<IwDestinationCards :items="picks.destinations" />
		</IwSection>
		<AppTourPackages :trips="picks.trips" />
		<IwTravelStories :items="picks.stories.slice(0, 2)" />
		<IwLocalHighlights :moment-ids="picks.momentIds" :provider-ids="picks.providerIds" />
		<AppTourCustom />
		<AppTourCompanion />
		<AppTourGuide :guides="picks.guides" />
		<AppTourShopEntry v-if="shopEntryEnabled" />
		<AppTourFaq />

		<AppTourFloatCta />
	</div>
</template>

<style scoped>
.tour-home { width: 100%; min-width: 0; }
.tour-home :deep(p:not(.iw-label, .iw-lead, .iw-error)) { color: var(--iw-muted); text-wrap: pretty; }
</style>
