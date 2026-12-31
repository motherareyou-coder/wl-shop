<script setup lang="ts">
defineOptions({ name: 'IwPlannerFrame' })
const props = defineProps<{ mode: 'custom' | 'companion' | 'full', host?: string, hostId?: number, destination?: string }>()
const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const positions = { custom: BANNER_POSITION.CUSTOM_HERO, companion: BANNER_POSITION.COMPANION_HERO, full: BANNER_POSITION.FULL_HERO }
const [photo, trips, places] = await Promise.all([
	usePageHero(positions[props.mode]),
	route.query.journey ? useAllTrips() : Promise.resolve([]),
	useDestinations(),
])
const trip = trips.find(row => String(row.id) === route.query.journey)
const selected = places.find(place => String(place.id) === route.query.destinationId || place.name === props.destination)
const image = trip?.picUrl || selected?.picUrl || photo
const meta = await useFileMetaMap(image ? [image] : [])
const modes = ['custom', 'full', 'companion'] as const
function link(mode: typeof modes[number]) {
	const query = { ...route.query }
	if (mode === 'custom' || props.mode !== 'custom') {
		delete query.preferredProviderId
		query.host = mode !== 'custom' && props.hostId ? String(props.hostId) : undefined
	}
	return { path: localePath(`/${mode}`), query }
}
</script>

<template>
	<div class="itinerary f-page">
		<header class="f-lead">
			<div class="eyebrow">
				{{ t('explore.china') }} · {{ t(`explore.${mode}Tab`) }}
			</div>
			<h1>{{ t(`explore.${mode}Title`) }} <em>{{ mode === 'companion' && host ? t('explore.withName', { name: host }) : t(`explore.${mode}Accent`) }}</em></h1>
			<p>{{ t(`explore.${mode}Lead`) }}</p>
			<figure v-if="image">
				<TripPhoto :src="image" :alt="meta[image]?.alt || trip?.title || selected?.name || ''" eager />
				<NuxtLink v-if="trip" :to="$path(`/trips/${trip.id}`)">
					<small>{{ t('explore.days', { n: trip.days }) }} · {{ t('explore.starting') }}</small>
					{{ tripDisplayName(trip) }} <IwIcon name="out" />
				</NuxtLink>
			</figure>
			<div class="f-trust">
				<IwIcon name="shield" />
				<div>
					<h2>{{ t('explore.care') }}</h2>
					<p v-if="mode !== 'companion'">
						{{ t('explore.agencyText') }}
					</p>
					<p v-if="mode !== 'custom'">
						{{ t('explore.providerText') }}
					</p>
					<NuxtLink class="link" :to="$path('/how-it-works')">
						{{ t('explore.how') }} <IwIcon name="right" />
					</NuxtLink>
				</div>
			</div>
		</header>
		<div class="f-card">
			<nav v-if="!route.query.preOrderId" class="f-modes" :aria-label="t('explore.travel')">
				<NuxtLink v-for="option in modes" :key="option" :to="link(option)" :aria-current="option === mode ? 'page' : undefined">
					{{ t(`explore.${option}Tab`) }}
				</NuxtLink>
			</nav>
			<slot></slot>
		</div>
	</div>
</template>
