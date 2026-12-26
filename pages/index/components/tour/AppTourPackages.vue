<script setup lang="ts">
import type { CaseShareVO } from '~/composables/useCaseShareApi'
import type { WinkStory } from '~/composables/useTravelCatalog'

defineOptions({ name: 'AppTourPackages' })
const props = defineProps<{ trips: CaseShareVO[], story?: WinkStory }>()
const [places, people] = await Promise.all([useDestinations(), useFeaturedHosts(props.story?.hostIds.slice(0, 1) || [])])
const featured = props.story || props.trips[0]
const start = props.story ? 0 : 1
const samples = props.trips.slice(start, start + 3)
const host = people[0]
const { t, te } = useI18n()
function label(trip: CaseShareVO, story = false) {
	const key = `tour.caseList.filter${trip.type?.[0]?.toUpperCase()}${trip.type?.slice(1)}`
	return [story && t('explore.story'), trip.days && t('explore.days', { n: trip.days }), trip.pace || (te(key) && t(key))].filter(Boolean).join(' · ')
}
</script>

<template>
	<section v-if="featured" class="journeys iw-container">
		<header class="section-title">
			<div>
				<h2 class="iw-heading">
					{{ $t('wink.home.tripIdeas') }} <span class="iw-heading__accent">{{ $t('wink.home.customise') }}</span>
				</h2>
				<p>{{ $t('explore.tripIntro') }}</p>
			</div>
			<IwButton :to="$path('/case')" variant="link" arrow>
				{{ $t('wink.home.allTrips') }}
			</IwButton>
		</header>
		<div class="journey-layout">
			<article class="feature">
				<figure class="iw-photo">
					<TripPhoto v-if="featured.picUrl" :src="featured.picUrl" :alt="featured.title" sizes="(max-width: 720px) 94vw, 46vw" />
					<figcaption v-if="tripCaption(featured, places)" class="location">
						<IwIcon name="pin" /> {{ tripCaption(featured, places) }}
					</figcaption>
				</figure>
				<div class="feature-copy">
					<p class="iw-label">
						{{ label(featured, !!story) }}
					</p>
					<h3 class="iw-title">
						{{ story ? story.title : tripDisplayName(featured) }}
					</h3>
					<p v-if="featured.introduction">
						{{ featured.introduction }}
					</p>
					<div class="story-end">
						<IwButton :to="$path(`/${story ? 'case' : 'trips'}/${featured.id}`)" variant="link" arrow>
							{{ $t(story ? 'explore.readStory' : 'iw.view') }}
						</IwButton>
						<NuxtLink v-if="host" :to="$path(`/staff/${host.id}`)" class="byline">
							<IwPortrait :item="host" bare />{{ $t('explore.meet', { name: host.name }) }} <IwIcon name="out" />
						</NuxtLink>
					</div>
				</div>
			</article>
			<div class="samples">
				<article v-for="trip in samples" :key="trip.id" class="sample">
					<div class="iw-photo">
						<TripPhoto v-if="trip.picUrl" :src="trip.picUrl" :alt="trip.title" sizes="(max-width: 1024px) 30vw, 18vw" />
					</div>
					<div>
						<p class="iw-label">
							{{ label(trip) }}
						</p>
						<h3 class="iw-title">
							{{ tripDisplayName(trip) }}
						</h3>
						<p class="excerpt">
							{{ trip.introduction }}
						</p>
						<IwButton :to="$path(`/trips/${trip.id}`)" variant="link" arrow>
							{{ $t('iw.view') }}
						</IwButton>
					</div>
				</article>
				<div class="ask-planner">
					<p>{{ $t('wink.home.tailor') }}</p>
					<IwButton :to="$path('/custom')" arrow>
						{{ $t('wink.home.planner') }}
					</IwButton>
				</div>
			</div>
		</div>
	</section>
</template>
