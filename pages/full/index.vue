<script setup lang="ts">
import { flattenCategories, useGuideCategories } from '~/composables/useGuideApi'
import { useFileMetaMap } from '~/composables/useSiteContent'
import { buildDestinationCards, destinationCategories } from '~/config/destinations'
import { photoCredits } from '~/config/trip-photos'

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

const service = ref<{ focusForm: () => void }>()
const destination = ref('')
// 目的地卡来自后台：导航里排在最前的四个目的地（名称、一句话介绍、封面图是分类数据），
// 天数和预算取自归属到该分类、排在最前的示例行程
const [{ data: categoryTree }, trips] = await Promise.all([useGuideCategories(), useAllTrips()])
const cities = buildDestinationCards(destinationCategories(flattenCategories(categoryTree.value)), trips).slice(0, 4)
const cityPhotoMeta = await useFileMetaMap(cities.map(city => city.photo))
const cityCredits = computed(() => photoCredits(cities.map(city => cityPhotoMeta[city.photo])))

function selectCity(name: string) {
	destination.value = name
	service.value?.focusForm()
}
</script>

<template>
	<IwService ref="service" v-model:destination="destination" full>
		<IwSection id="destinations" :title="$t('iw.service.where')" :intro="$t('iw.service.whereLead')">
			<IwRail :label="$t('iw.service.where')">
				<button v-for="city in cities" :key="city.id" type="button" class="iw-card" :aria-pressed="destination === city.name" @click="selectCity(city.name)">
					<span class="iw-photo">
						<TripPhoto :src="city.photo" :alt="cityPhotoMeta[city.photo]?.alt || city.name" sizes="(max-width: 720px) 88vw, (max-width: 1024px) 50vw, 25vw" />
					</span>
					<span class="iw-title">{{ city.name }} <IwIcon :name="destination === city.name ? 'check' : 'plus'" /></span>
					<small v-if="city.description">{{ city.description }}</small>
					<small v-if="city.days || city.budget">{{ [city.days ? $t('tour.caseList.daysLabel', { n: city.days }) : '', city.budget].filter(Boolean).join(' · ') }}</small>
				</button>
			</IwRail>
			<p v-if="cityCredits.length" class="credits">
				{{ $t('tour.caseDetail.photoCredits') }}: {{ cityCredits.map(item => item.name).join(', ') }}
			</p>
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
/* 目的地卡照片的署名 */
.credits { margin: 8px 0 0; font-size: var(--iw-small); color: var(--iw-muted); }
</style>
