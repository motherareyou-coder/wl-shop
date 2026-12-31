<script setup lang="ts">
defineOptions({ name: 'TravelDestinations' })
definePageMeta({ layout: 'travel' })

const { data, error, refresh } = await useDestinationDirectory()
useDirectoryStatus(error.value)
const { domain } = useRuntimeConfig().public
const route = useRoute()
useSEO({
	routeKey: 'destinations',
	get noIndex() { return !!error.value || !data.value?.length },
	breadcrumbs: [{ name: 'Home', url: domain }, { name: $t('wink.destinations'), url: domain + route.path }],
})
</script>

<template>
	<div class="itinerary j-page">
		<IwBreadcrumb class="j-crumbs" :items="[{ label: $t('explore.destinations') }]" />
		<div class="j-top">
			<div>
				<h1 class="j-title">
					{{ $t('wink.home.where') }} <em>{{ $t('wink.home.first') }}</em>
				</h1>
				<p class="j-lead">
					{{ $t('explore.placesIntro') }}
				</p>
			</div>
			<NuxtLink :to="$path('/case')" class="link">
				{{ $t('explore.seeTrips') }} <IwIcon name="right" />
			</NuxtLink>
		</div>
		<IwNotice v-if="error" kind="error" :message="$t('iw.member.unable')" @retry="refresh()" />
		<IwDestinationCards v-else-if="data?.length" :items="data" directory />
		<IwNotice v-else :message="$t('wink.empty')" />
		<IwJourneyPlan />
	</div>
</template>
