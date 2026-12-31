<script setup lang="ts">
import type { CaseShareVO } from '~/composables/useCaseShareApi'
import type { WinkDestination } from '~/composables/useTravelCatalog'

defineOptions({ name: 'IwJourneyTile' })
const props = defineProps<{ trip: CaseShareVO, cities: WinkDestination[], directory?: boolean, eager?: boolean }>()
const { t, te } = useI18n()
const caption = computed(() => {
	const type = props.trip.type || ''
	const key = `tour.caseList.filter${type.charAt(0).toUpperCase()}${type.slice(1)}`
	return [tripCaption(props.trip, props.cities), props.trip.pace || (te(key) && t(key))].filter(Boolean).join(' · ')
})
</script>

<template>
	<NuxtLink class="j-card" :to="$path(`/trips/${trip.id}`)">
		<div class="j-visual">
			<TripPhoto v-if="trip.picUrl" :eager="eager" :src="trip.picUrl" :alt="trip.title" sizes="(max-width:720px) 94vw, (max-width:1024px) 46vw, 31vw" />
			<span v-if="trip.days" class="j-stamp"><IwIcon name="clock" /> {{ $t('explore.days', { n: trip.days }) }}</span>
		</div>
		<div class="j-card-text">
			<div v-if="caption" class="j-label">
				{{ caption }}
			</div>
			<component :is="directory ? 'h2' : 'h3'" class="j-subhead">
				{{ tripDisplayName(trip) }}
			</component>
			<p v-if="trip.introduction">
				{{ trip.introduction }}
			</p>
			<span class="j-route">{{ $t('iw.view') }} <IwIcon name="right" /></span>
		</div>
	</NuxtLink>
</template>
