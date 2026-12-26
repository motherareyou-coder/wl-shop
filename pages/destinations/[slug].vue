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
	<div class="itinerary j-page">
		<IwBreadcrumb class="j-crumbs" :items="breadcrumbs" />
		<section class="j-city-hero">
			<div class="j-visual">
				<TripPhoto v-if="place.picUrl" eager :src="place.picUrl" :alt="meta[place.picUrl]?.alt || place.name" sizes="90vw" />
			</div>
			<div>
				<div class="j-label">
					{{ $t('explore.destinations') }}
				</div>
				<h1 class="j-title">
					{{ place.name }}
				</h1>
				<p v-if="place.description" class="j-lead">
					{{ place.description }}
				</p>
				<div class="j-actions actions">
					<NuxtLink :to="`${$path('/case')}?categoryId=${place.id}`" class="btn light">
						{{ $t('explore.explore') }} <IwIcon name="right" />
					</NuxtLink>
					<NuxtLink :to="planner" class="link">
						{{ $t('explore.planVisit') }} <IwIcon name="right" />
					</NuxtLink>
				</div>
			</div>
		</section>
		<section v-if="picks.trips.length" class="j-space">
			<header class="j-top">
				<h2 class="j-heading">
					{{ $t('explore.ways') }} <em>{{ place.name }}</em>
				</h2>
				<NuxtLink :to="$path('/case')" class="link">
					{{ $t('wink.home.allTrips') }} <IwIcon name="right" />
				</NuxtLink>
			</header>
			<div class="j-card-grid" :class="{ 'j-single': picks.trips.length === 1, 'j-pair': [2, 4].includes(picks.trips.length) }">
				<IwJourneyTile v-for="trip in picks.trips" :key="trip.id" :trip="trip" :cities="data || []" />
			</div>
		</section>
		<section v-if="picks.guides[0]" class="j-feature j-space">
			<div class="j-visual">
				<TripPhoto v-if="picks.guides[0].picUrl" :src="picks.guides[0].picUrl" :alt="picks.guides[0].title" />
			</div>
			<div>
				<div class="j-label">
					{{ $t('explore.before') }}
				</div>
				<h2 class="j-heading">
					{{ picks.guides[0].title }}
				</h2>
				<p>{{ picks.guides[0].introduction }}</p>
				<NuxtLink :to="$path(`/articles/${picks.guides[0].id}`)" class="link">
					{{ $t('explore.readGuide') }} <IwIcon name="right" />
				</NuxtLink>
			</div>
		</section>
		<IwTravelStories class="related-stories" :items="picks.stories.slice(0, 2)" embedded />
		<section class="j-plan j-space">
			<div>
				<h2 class="j-heading">
					{{ $t('explore.through') }} <em>{{ $t('wink.home.eyes') }}</em>
				</h2>
				<p>{{ $t('explore.cityNotes', { city: place.name }) }}</p>
			</div>
			<NuxtLink v-if="picks.momentIds.length" class="btn" :to="`${$path('/stories')}?city=${place.id}`">
				{{ $t('explore.local') }} <IwIcon name="right" />
			</NuxtLink>
			<NuxtLink v-else class="btn" :to="`${$path('/staff')}?city=${encodeURIComponent(place.name)}`">
				{{ $t('wink.findHost') }} <IwIcon name="right" />
			</NuxtLink>
		</section>
	</div>
</template>
