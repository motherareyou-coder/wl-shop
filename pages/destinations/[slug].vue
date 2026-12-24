<script setup lang="ts">
defineOptions({ name: 'TravelDestination' })
definePageMeta({ layout: 'travel' })
const route = useRoute()
const { domain } = useRuntimeConfig().public
const { data, error } = await useDestinationDirectory()
const place = data.value?.find(item => item.slug === route.params.slug)
if (!place || error.value)
	failDetailPage(error.value, 'Destination unavailable', 'Failed to load destination')

const [picks, meta] = await Promise.all([
	useDiscovery({ destinationId: place.id, limit: 8 }),
	useFileMetaMap([place.picUrl]),
])
const listTitle = $t('wink.destinations')
const breadcrumbs = [{ label: listTitle, to: '/destinations' }, { label: place.name }]
const planner = `${$path('/custom')}?destinationId=${place.id}&destination=${encodeURIComponent(place.name)}#custom-form`
useSEO({
	routeKey: 'destination',
	title: `${place.name} | ${listTitle}`,
	description: place.description || undefined,
	image: place.picUrl || undefined,
	noIndex: !place.description,
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: listTitle, url: domain + $path('/destinations') },
		{ name: place.name, url: domain + route.path },
	],
})
</script>

<template>
	<div>
		<IwBreadcrumb :items="breadcrumbs" />
		<IwPageIntro :title="place.name" :lead="place.description || ''" :label="listTitle" :photo="place.picUrl" :alt="meta[place.picUrl]?.alt || place.name">
			<div class="actions">
				<IwButton :to="planner" arrow>{{ $t('wink.planHere') }}</IwButton>
				<IwButton :to="`${$path('/staff')}?city=${encodeURIComponent(place.name)}`" variant="outline">{{ $t('wink.findHost') }}</IwButton>
			</div>
		</IwPageIntro>
		<IwSection v-if="picks.trips.length" :title="$t('iw.ideas')" :action="$t('iw.allTrips')" :to="`${$path('/case')}?categoryId=${place.id}`">
			<IwRail :label="$t('iw.ideas')">
				<TripCard v-for="trip in picks.trips" :key="trip.id" :item="trip" />
			</IwRail>
		</IwSection>
		<IwTravelStories :items="picks.stories" />
		<IwLocalHighlights :provider-ids="picks.providerIds" :moment-ids="picks.momentIds" :destination-id="place.id" />
		<IwSection v-if="picks.guides.length" :title="$t('tour.guide.heading')" :to="$path('/articles')" :action="$t('tour.guide.viewAll')" tone="sand">
			<IwRail :label="$t('tour.guide.heading')">
				<GuideCard v-for="guide in picks.guides" :key="guide.id" :item="guide" />
			</IwRail>
		</IwSection>
	</div>
</template>

<style scoped>
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
</style>
