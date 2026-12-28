<script setup lang="ts">
import type { WinkDestination } from '~/composables/useTravelCatalog'

defineOptions({ name: 'IwJourneyPlan' })
const props = defineProps<{ city?: WinkDestination, source?: string }>()
const customPath = $path('/custom')
const planner = computed(() => {
	if (props.source)
		return props.source
	if (!props.city)
		return customPath
	return `${customPath}?destinationId=${props.city.id}&destination=${encodeURIComponent(props.city.name)}#custom-form`
})
</script>

<template>
	<section class="j-plan j-space">
		<div>
			<h2 v-if="city" class="j-heading">
				{{ $t('explore.own') }} <em>{{ city.name }}</em>
			</h2>
			<h2 v-else class="j-heading">
				{{ $t('explore.start') }} <em>{{ $t('explore.you') }}</em> {{ $t('explore.begin') }}
			</h2>
			<p>{{ $t('explore.tellUs') }}</p>
		</div>
		<NuxtLink :to="planner" class="btn">
			{{ $t('iw.tours.action') }} <IwIcon name="right" />
		</NuxtLink>
	</section>
</template>
