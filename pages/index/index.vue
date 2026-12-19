<script setup lang="ts">
import AppTourAdvantage from './components/tour/AppTourAdvantage.vue'
import AppTourBanner from './components/tour/AppTourBanner.vue'
import AppTourCompanion from './components/tour/AppTourCompanion.vue'
import AppTourCustom from './components/tour/AppTourCustom.vue'
import AppTourFaq from './components/tour/AppTourFaq.vue'
import AppTourFloatCta from './components/tour/AppTourFloatCta.vue'
import AppTourGuide from './components/tour/AppTourGuide.vue'
import AppTourPackages from './components/tour/AppTourPackages.vue'
import AppTourProcess from './components/tour/AppTourProcess.vue'
import AppTourShopEntry from './components/tour/AppTourShopEntry.vue'
import AppTourTrust from './components/tour/AppTourTrust.vue'

defineOptions({ name: 'TourHome' })

definePageMeta({
	layout: 'travel',
})

const { domain, shopEntryEnabled } = useRuntimeConfig().public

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
		<AppTourCustom />
		<AppTourCompanion />
		<AppTourPackages />
		<AppTourProcess />
		<AppTourTrust />
		<AppTourGuide />
		<AppTourShopEntry v-if="shopEntryEnabled" />
		<AppTourFaq />

		<AppTourFloatCta />
	</div>
</template>

<style scoped>
.tour-home { width: 100%; min-width: 0; }
.tour-home :deep(p:not(.iw-label, .iw-lead, .iw-error)) { color: var(--iw-muted); text-wrap: pretty; }
</style>
