<script setup lang="ts">
definePageMeta({ layout: 'travel' })

const route = useRoute()
const { domain } = useRuntimeConfig().public
const { t } = useI18n()
const id = parseRouteId(route.params.id)
if (id === null)
	failDetailPage(null, 'Story not found', 'Failed to load story')
const [post] = await useTravelUpdates([id], undefined, true)
if (!post)
	failDetailPage(null, 'Story not found', 'Failed to load story')
const [[host], places] = await Promise.all([useFeaturedHosts([post.providerId], true), useDestinations()])
if (!host)
	failDetailPage(null, 'Host not found', 'Failed to load host')
const city = places.find(place => place.id === post.destinationId)
const title = post.title || t('explore.noteTitle', { city: city?.name || host.baseLocation || t('explore.china'), name: host.name })
const cover = post.images[0] || city?.picUrl
const crumbs = [
	{ label: t('explore.local'), to: '/stories' },
	...(city ? [{ label: city.name, to: `/stories?city=${city.id}` }] : []),
	{ label: host.name },
]
useSEO({
	title,
	description: post.text.slice(0, 160),
	image: cover || undefined,
	noIndex: !post.text.trim(),
	breadcrumbs: [{ name: t('explore.home'), url: domain }, { name: t('explore.local'), url: domain + $path('/stories') }, { name: title, url: domain + route.path }],
})
</script>

<template>
	<div class="itinerary lo-shell">
		<IwBreadcrumb class="j-crumbs" :items="crumbs" />
		<article class="story" :class="{ 'with-cover': cover }">
			<figure v-if="cover" class="lo-photo">
				<TripPhoto :src="cover" :alt="title" eager sizes="(max-width: 720px) 92vw, 45vw" />
				<span v-if="city" class="lo-place"><IwIcon name="pin" /> {{ city.name }}</span>
			</figure>
			<div>
				<div class="lo-credit">
					<NuxtLink :to="$path(`/staff/${host.id}`)" class="lo-byline">
						<IwPortrait :item="host" bare />
						<strong>{{ host.name }}</strong>
					</NuxtLink>
					<time>{{ post.date }}</time>
				</div>
				<h1>{{ title }}</h1>
				<p>{{ post.text }}</p>
				<NuxtLink v-if="city" class="link" :to="$path(destinationPath(city))">
					{{ t('explore.exploreCity', { city: city.name }) }} <IwIcon name="right" />
				</NuxtLink>
			</div>
		</article>
		<div v-if="post.images.length > 1" class="more">
			<TripPhoto v-for="(photo, i) in post.images.slice(1)" :key="photo" :src="photo" :alt="t('iw.people.photo', { n: i + 2, name: host.name })" />
		</div>
		<div class="post-thread">
			<IwMoments :id="host.id" :user-id="host.userId || post.userId" :name="host.name" :post="post" />
			<aside>
				<h2>{{ t('explore.spend', { name: host.name }) }}</h2>
				<p>{{ host.bio || host.role }}</p>
				<NuxtLink class="btn" :to="$path(`/staff/${host.id}`)">
					{{ t('iw.profile') }} <IwIcon name="right" />
				</NuxtLink>
				<NuxtLink class="link" :to="`${$path('/companion')}?host=${host.id}#cp-form`">
					{{ t('explore.askDates') }} <IwIcon name="right" />
				</NuxtLink>
			</aside>
		</div>
	</div>
</template>

<style scoped>
.story { margin-top: 20px; }
.with-cover, .post-thread, .more { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(24px, 5vw, 80px); align-items: center; }
.lo-photo { aspect-ratio: 1.1; }
.lo-byline .portrait { width: 48px; height: 48px; border-radius: 50%; overflow: hidden; }
.lo-byline :deep(img), .more img { object-fit: cover; width: 100%; height: 100%; }
.lo-byline :deep(.initials) { font-size: 14px; }
.story h1 { font-size: clamp(36px, 3.65vw, 56px); margin-block: 24px 16px; }
.story p { white-space: pre-line; }
.more { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-top: 20px; }
.more img { aspect-ratio: 1.6; border-radius: var(--lo-round); }
.post-thread { grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); align-items: start; margin-top: var(--lo-space); padding-top: var(--lo-space); border-top: 1px solid var(--iw-border); }
aside { display: grid; justify-items: start; gap: 16px; background: var(--iw-mist); border-radius: var(--lo-round); padding: clamp(24px, 3vw, 44px); }
aside h2 { font-size: clamp(24px, 2.5vw, 32px); }
@media (max-width: 720px) {
	.with-cover, .post-thread { grid-template-columns: 1fr; }
	.lo-photo { aspect-ratio: 1.44; }
}
</style>
