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
		<AppTourAdvantage />
		<IwSection
			v-if="picks.destinations.length" class="home-places"
			:title="$t('wink.home.where')" :accent="$t('wink.home.first')"
			:action="$t('wink.allPlaces')" :to="$path('/destinations')"
		>
			<IwDestinationCards :items="picks.destinations" />
		</IwSection>
		<AppTourPackages :trips="picks.trips" :story="picks.stories[0]" />
		<IwTravelStories class="more-stories" :items="picks.stories.slice(1, 3)" />
		<IwLocalHighlights :moment-ids="picks.momentIds.slice(0, 3)" :provider-ids="picks.providerIds" />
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
.tour-home .home-places { padding-block: 36px 0; }
.tour-home :deep(.section-title) { margin-bottom: 24px; }
.tour-home .more-stories { padding-top: 0; }
@media (min-width: 1200px) and (max-height: 879px), (max-width: 720px) {
	.tour-home .home-places { padding-top: 28px; }
	.home-places :deep(.section-title) { margin-bottom: 20px; }
}
</style>
