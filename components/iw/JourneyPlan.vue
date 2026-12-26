<script setup lang="ts">
import type { WinkDestination } from '~/composables/useTravelCatalog'

defineOptions({ name: 'IwJourneyPlan' })
defineProps<{ city?: WinkDestination, source?: string }>()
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
		<NuxtLink :to="source || (city ? `${$path('/custom')}?destinationId=${city.id}&destination=${encodeURIComponent(city.name)}#custom-form` : $path('/custom'))" class="btn">
			{{ $t('iw.tours.action') }} <IwIcon name="right" />
		</NuxtLink>
	</section>
</template>
