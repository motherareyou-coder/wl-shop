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
function postLink(id: number) {
	return localePath(`/stories/${id}`)
}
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
			<article v-for="note in notes" :key="note.id" class="lo-note">
				<NuxtLink v-if="note.images[0]" class="lo-photo" :to="postLink(note.id)">
					<TripPhoto :src="note.images[0]" :alt="note.author || t('explore.local')" />
					<span class="lo-place"><IwIcon name="pin" /> {{ places.find(item => item.id === note.destinationId)?.name || note.author }}</span>
				</NuxtLink>
				<div class="lo-details">
					<div class="lo-credit">
						<NuxtLink class="lo-byline" :to="localePath(`/staff/${note.providerId}`)">
							<IwIcon name="person" /> {{ note.author }}
						</NuxtLink>
						<time>{{ note.date }}</time>
					</div>
					<NuxtLink class="lo-read" :to="postLink(note.id)">
						<p>{{ note.text }}</p>
					</NuxtLink>
					<div class="lo-last">
						<span class="lo-reactions"><IwIcon name="heart" /> {{ note.likes }} <IwIcon name="chat" /> {{ note.commentCount }}</span>
						<NuxtLink class="link" :to="postLink(note.id)">
							{{ t('explore.read') }} <IwIcon name="right" />
						</NuxtLink>
					</div>
				</div>
			</article>
		</div>
		<div v-else class="lo-empty">
			<h2>{{ t('explore.noNotes') }}</h2>
			<NuxtLink :to="city ? `${localePath('/articles')}?categoryId=${city.id}` : localePath('/articles')" class="btn">
				{{ t('explore.tips') }} <IwIcon name="right" />
			</NuxtLink>
		</div>
	</div>
</template>
