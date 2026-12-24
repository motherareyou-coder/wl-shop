<script setup lang="ts">
defineOptions({ name: 'IwLocalHighlights' })
const props = defineProps<{ momentIds: number[], providerIds: number[], destinationId?: number }>()
const [updates, staff, places] = await Promise.all([
	useTravelUpdates(props.momentIds, props.destinationId),
	useFeaturedHosts(props.providerIds),
	useDestinations(),
	useGuideCategories(),
])
const names = new Map(places.map(place => [place.id, place.name]))
</script>

<template>
	<div>
		<IwSection v-if="updates.length" :title="$t('wink.localNotes')" tone="mist">
			<IwRail :label="$t('wink.localNotes')">
				<NuxtLink
					v-for="post in updates" :key="post.id" class="post"
					:to="`${$path(`/staff/${post.providerId}`)}?moment=${post.id}#moment-${post.id}`"
				>
					<TripPhoto v-if="post.images[0]" :src="post.images[0]" :alt="names.get(post.destinationId) || post.author" />
					<div>
						<h3 class="iw-label"><IwIcon name="pin" /> {{ names.get(post.destinationId) }}</h3>
						<p>{{ post.text }}</p>
						<span class="iw-link">{{ post.author || $t('iw.profile') }} <IwIcon name="right" /></span>
					</div>
				</NuxtLink>
			</IwRail>
		</IwSection>
		<IwSection :title="$t('iw.staff')" :intro="$t('iw.staffIntro')" :to="$path('/staff')" :action="$t('wink.findHost')">
			<IwRail v-if="staff.length" :label="$t('iw.staff')">
				<IwStaffCard v-for="member in staff" :key="member.id" :item="member" />
			</IwRail>
			<div class="actions">
				<IwButton :to="destinationId ? `${$path('/companion')}?destinationId=${destinationId}#cp-form` : $path('/companion')" arrow>
					{{ $t('wink.match') }}
				</IwButton>
				<IwButton variant="link" :to="$path('/staff/apply')" arrow>{{ $t('wink.apply') }}</IwButton>
			</div>
		</IwSection>
	</div>
</template>

<style scoped>
.post { display: flex; flex-direction: column; border-radius: var(--iw-r-card); background: var(--iw-paper); overflow: hidden; }
.post img { width: 100%; aspect-ratio: 4/3; object-fit: cover; height: auto; }
.post > div { padding: 22px; flex: 1; display: flex; flex-direction: column; align-items: start; }
.post p { margin: 14px 0; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; overflow: hidden; }
.post .iw-link { margin-top: auto; }
.actions { display: flex; align-items: center; flex-wrap: wrap; gap: 12px 26px; margin-top: 24px; }
</style>
