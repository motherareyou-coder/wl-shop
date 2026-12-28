<script setup lang="ts">
defineOptions({ name: 'LocalTravelStories' })
definePageMeta({ layout: 'travel', key: route => route.fullPath.split('#')[0] })
const route = useRoute()
const places = await useDestinations()
const city = places.find(place => String(place.id) === route.query.city)
const picks = await useDiscovery({ destinationId: city?.id, limit: 12 })
const notes = await useTravelUpdates(picks.momentIds, city?.id)
const { t } = useI18n()
const localePath = useLocalePath()
const { domain } = useRuntimeConfig().public
useSEO({
	title: t('explore.local'),
	description: t('explore.notesIntro'),
	noIndex: !notes.length,
	breadcrumbs: [{ name: t('explore.home'), url: domain }, { name: t('explore.local'), url: domain + route.path }],
})
</script>

<template>
	<div class="itinerary lo-shell">
		<div class="lo-intro">
			<div>
				<div class="eyebrow">
					{{ t('explore.postcards') }}
				</div>
				<h1>{{ t('explore.storiesFrom') }} <em>{{ t('explore.locals') }}</em></h1>
				<p>{{ t('explore.walk') }}</p>
			</div>
			<NuxtLink class="link" :to="city ? `${localePath('/staff')}?city=${encodeURIComponent(city.name)}` : localePath('/staff')">
				{{ t('explore.meetHosts') }} <IwIcon name="right" />
			</NuxtLink>
		</div>
		<nav class="lo-tabs" :aria-label="t('explore.city')">
			<NuxtLink :aria-current="!city ? 'page' : undefined" :to="localePath('/stories')">
				{{ t('explore.allNotes') }}
			</NuxtLink>
			<NuxtLink v-for="place in places" :key="place.id" :to="`${localePath('/stories')}?city=${place.id}`" :aria-current="place.id === city?.id ? 'page' : undefined">
				{{ place.name }}
			</NuxtLink>
		</nav>
		<div v-if="notes.length" class="lo-stream">
			<IwLocalStoryCard
				v-for="note in notes" :key="note.id"
				:note="note" :place="places.find(item => item.id === note.destinationId)?.name"
			/>
		</div>
		<div v-else class="lo-empty">
			<h2>{{ t('explore.noNotes') }}</h2>
			<NuxtLink :to="city ? `${localePath('/articles')}?categoryId=${city.id}` : localePath('/articles')" class="btn">
				{{ t('explore.tips') }} <IwIcon name="right" />
			</NuxtLink>
		</div>
	</div>
</template>
