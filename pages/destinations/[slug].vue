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
const hosts = await useFeaturedHosts(picks.providerIds.slice(0, 4))
const hostLink = `${$path('/staff')}?city=${encodeURIComponent(place.name)}`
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
					{{ place.description?.includes('·') ? place.description.split('·')[0].trim() : $t('explore.destinations') }}
				</div>
				<h1 class="j-title">
					{{ place.name }}
				</h1>
				<p v-if="place.description" class="j-lead">
					{{ place.description.split('·').slice(place.description.includes('·') ? 1 : 0).join('·').trim() }}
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
		<section v-if="picks.momentIds.length || hosts.length" class="j-plan j-space">
			<div>
				<h2 class="j-heading">
					{{ $t('explore.through') }} <em>{{ $t('wink.home.eyes') }}</em>
				</h2>
				<p v-if="picks.momentIds.length">
					{{ $t('explore.cityNotes', { city: place.name }) }}
				</p>
				<p v-else>
					{{ $t('explore.hostsIntro') }}
				</p>
				<div v-if="hosts.length" class="city-hosts">
					<NuxtLink v-for="host in hosts" :key="host.id" class="city-hosts__link" :to="$path(`/staff/${host.id}`)">
						<IwPortrait :item="host" bare /> {{ host.name }}
					</NuxtLink>
				</div>
			</div>
			<div class="j-actions">
				<NuxtLink v-if="picks.momentIds.length" class="btn" :to="`${$path('/stories')}?city=${place.id}`">
					{{ $t('explore.local') }} <IwIcon name="right" />
				</NuxtLink>
				<NuxtLink v-if="hosts.length" :class="picks.momentIds.length ? 'link' : 'btn'" :to="hostLink">
					{{ $t('wink.findHost') }} <IwIcon name="right" />
				</NuxtLink>
			</div>
		</section>
		<IwJourneyPlan v-else :city="place" />
	</div>
</template>

<style scoped>
.city-hosts { display: flex; flex-wrap: wrap; gap: var(--iw-space-4); margin-top: var(--iw-space-4); }
.city-hosts__link { display: inline-flex; gap: var(--iw-space-2); align-items: center; min-height: 44px; color: var(--iw-brand); font-weight: var(--iw-medium); }
.city-hosts__link:hover { text-decoration: underline; }
.city-hosts__link .portrait { width: 40px; height: 40px; overflow: hidden; border-radius: 50%; }
.city-hosts__link :deep(.portrait img) { width: 100%; height: 100%; object-fit: cover; }
.city-hosts__link :deep(.initials) { font-size: var(--iw-small); }
</style>
