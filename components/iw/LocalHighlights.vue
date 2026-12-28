<script setup lang="ts">
import type { GuideSummary } from '~/composables/useGuideApi'

defineOptions({ name: 'IwLocalHighlights' })
const props = defineProps<{ momentIds: number[], providerIds: number[], guides: GuideSummary[] }>()
const [updates, staff, places] = await Promise.all([
	useTravelUpdates(props.momentIds),
	useFeaturedHosts(props.providerIds),
	useDestinations(),
	useGuideCategories(),
	useAllTrips(),
])
const names = new Map(places.map(place => [place.id, place.name]))
const guides = props.guides.slice(0, 3)
</script>

<template>
	<section v-if="updates.length || guides.length" class="stories">
		<div class="iw-container">
			<header class="section-title">
				<div>
					<h2 class="iw-heading">
						{{ $t('wink.home.notes') }} <span class="iw-heading__accent">{{ $t('wink.home.eyes') }}</span>
					</h2>
					<p>{{ $t(updates.length ? 'explore.notesIntro' : 'explore.guideIntro') }}</p>
				</div>
				<IwButton variant="link" :to="$path(updates.length ? '/stories' : '/articles')" arrow>
					{{ $t(updates.length ? 'explore.moreStories' : 'explore.tips') }}
				</IwButton>
			</header>
			<div v-if="updates.length" class="story-grid">
				<article v-for="post in updates" :key="post.id" class="post">
					<div class="iw-photo">
						<TripPhoto v-if="post.images[0]" :src="post.images[0]" :alt="names.get(post.destinationId) || post.author" />
					</div>
					<h3 class="iw-title">
						<NuxtLink :to="$path(`/stories/${post.id}`)">
							{{ post.title || names.get(post.destinationId) || post.author }}
						</NuxtLink>
					</h3>
					<p class="excerpt">
						{{ post.text.split(/\r?\n/)[0] }}
					</p>
					<div class="story-end">
						<NuxtLink class="byline" :to="$path(`/staff/${post.providerId}`)">
							<span v-if="post.avatar" class="portrait"><TripPhoto :src="post.avatar" alt="" sizes="44px" /></span>
							<IwIcon v-else name="person" />
							<span>{{ post.author }}<small>{{ names.get(post.destinationId) }}</small></span>
						</NuxtLink>
						<NuxtLink class="reactions" :aria-label="$t('explore.local')" :to="$path(`/stories/${post.id}`)">
							<IwIcon name="heart" /> {{ post.likes }} <IwIcon name="chat" /> {{ post.commentCount }}
						</NuxtLink>
					</div>
				</article>
			</div>
			<div v-else class="story-grid">
				<article v-for="guide in guides" :key="guide.id" class="post">
					<div class="iw-photo">
						<TripPhoto v-if="guide.picUrl" :src="guide.picUrl" :alt="guide.title" sizes="(max-width: 720px) 94vw, 31vw" />
					</div>
					<h3 class="iw-title">
						<NuxtLink :to="$path(`/articles/${guide.id}`)">
							{{ guide.title }}
						</NuxtLink>
					</h3>
					<p class="excerpt">
						{{ guide.introduction }}
					</p>
					<div class="story-end">
						<span class="byline"><IwIcon name="map" /><span>{{ guide.author || $t('explore.tips') }}<small>{{ guide.categoryName || guide.date }}</small></span></span>
						<IwIcon name="out" />
					</div>
				</article>
			</div>
		</div>
	</section>
	<section class="hosts host-section iw-container">
		<header class="section-title">
			<div>
				<h2 class="iw-heading">
					{{ $t('explore.choose') }} <span class="iw-heading__accent">{{ $t('explore.yourHost') }}</span>
				</h2>
				<p>{{ $t('explore.hostsIntro') }}</p>
			</div>
			<IwButton :to="$path('/staff')" variant="link" arrow>
				{{ $t('wink.home.browseHosts') }}
			</IwButton>
		</header>
		<div class="iw-grid-cards">
			<article v-for="member in staff" :key="member.id" class="host staff-card">
				<IwPortrait :item="member" bare />
				<div class="host-name">
					<h3 class="iw-title">
						{{ member.name }} <IwIcon name="shield" />
					</h3>
					<span v-if="member.baseLocation"><IwIcon name="pin" /> {{ member.baseLocation }}</span>
				</div>
				<p>{{ member.specialties.slice(0, 2).join(' · ') || member.role }}</p>
				<p class="languages">
					{{ member.languages.join(', ') }}
				</p>
				<IwButton :to="$path(`/staff/${member.id}`)" variant="link" arrow>
					{{ $t('iw.profile') }}
				</IwButton>
			</article>
		</div>
		<div class="host-help actions">
			<p>
				<IwIcon name="chat" /> {{ $t('wink.home.help') }} <IwButton :to="$path('/companion')" variant="link" arrow>
					{{ $t('explore.suggest') }}
				</IwButton>
			</p>
			<IwButton variant="link" :to="$path('/staff/apply')">
				{{ $t('explore.join') }} <IwIcon name="out" />
			</IwButton>
		</div>
	</section>
</template>
