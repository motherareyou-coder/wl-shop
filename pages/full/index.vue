<script setup lang="ts">
import { buildDestinationCards } from '~/config/destinations'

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

const { t } = useI18n()
const service = ref<{ focusForm: () => void }>()
const destination = ref('')
const trips = await useAllTrips()
const cities = buildDestinationCards(trips)
	.filter(city => ['beijing', 'chengdu', 'xian', 'yunnan'].includes(city.key))
	.map(city => ({ ...city, name: t(`tour.customPage.dest.${city.key}.name`) }))

function selectCity(name: string) {
	destination.value = name
	service.value?.focusForm()
}
</script>

<template>
	<IwService ref="service" v-model:destination="destination" full>
		<IwSection id="destinations" :title="$t('iw.service.where')" :intro="$t('iw.service.whereLead')">
			<IwRail :label="$t('iw.service.where')">
				<button v-for="city in cities" :key="city.key" type="button" class="iw-card" :aria-pressed="destination === city.name" @click="selectCity(city.name)">
					<span class="iw-photo">
						<TripPhoto :src="city.photo" :alt="city.alt" sizes="(max-width: 720px) 88vw, (max-width: 1024px) 50vw, 25vw" />
					</span>
					<span class="iw-title">{{ city.name }} <IwIcon :name="destination === city.name ? 'check' : 'plus'" /></span>
					<small>{{ $t(`tour.customPage.dest.${city.key}.desc`) }}</small>
					<small v-if="city.days || city.budget">{{ [city.days ? $t('tour.caseList.daysLabel', { n: city.days }) : '', city.budget].filter(Boolean).join(' · ') }}</small>
				</button>
			</IwRail>
		</IwSection>
		<template #routes>
			<IwSection v-if="trips.length" :title="$t('iw.ideas')" :intro="$t('iw.ideasIntro')" :action="$t('iw.allTrips')" :to="$path('/case')">
				<IwRail :label="$t('iw.ideas')">
					<TripCard v-for="trip in trips.slice(0, 4)" :key="trip.id" :item="trip" />
				</IwRail>
			</IwSection>
		</template>
	</IwService>
</template>

<style scoped>
.iw-title { display: flex; align-items: center; justify-content: space-between; }
.ic { color: var(--iw-brand); }
button[aria-pressed=true] .iw-photo { outline: 3px solid var(--iw-brand); outline-offset: 2px; }
</style>
