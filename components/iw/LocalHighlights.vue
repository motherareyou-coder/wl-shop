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
		<IwSection
			v-if="updates.length" :title="$t(destinationId ? 'wink.localNotes' : 'wink.home.notes')"
			:accent="destinationId ? '' : $t('wink.home.eyes')" tone="mist"
		>
			<IwRail :label="$t('wink.localNotes')" :class="{ notes: !destinationId }">
				<NuxtLink
					v-for="post in updates" :key="post.id" class="post"
					:to="`${$path(`/staff/${post.providerId}`)}?moment=${post.id}#moment-${post.id}`"
				>
					<TripPhoto v-if="post.images[0]" :src="post.images[0]" :alt="names.get(post.destinationId) || post.author" />
					<div>
						<h3 class="iw-label">
							<IwIcon name="pin" /> {{ names.get(post.destinationId) }}
						</h3>
						<p>{{ post.text }}</p>
						<span class="iw-link">{{ post.author || $t('iw.profile') }} <IwIcon name="right" /></span>
					</div>
				</NuxtLink>
			</IwRail>
		</IwSection>
		<IwSection
			:class="{ 'host-section': !destinationId, 'adjacent': !destinationId && !updates.length }"
			:title="$t(destinationId ? 'iw.staff' : 'wink.home.choose')" :accent="destinationId ? '' : $t('wink.home.localHost')"
			:intro="$t('iw.staffIntro')" :to="$path('/staff')" :action="$t(destinationId ? 'wink.findHost' : 'wink.home.browseHosts')"
		>
			<IwRail v-if="staff.length" :label="$t('iw.staff')">
				<IwStaffCard v-for="member in staff" :key="member.id" :item="member" />
			</IwRail>
			<div class="actions">
				<span v-if="!destinationId"><IwIcon name="chat" /> {{ $t('wink.home.help') }}</span>
				<IwButton
					:to="destinationId ? `${$path('/companion')}?destinationId=${destinationId}#cp-form` : $path('/companion')"
					:variant="destinationId ? 'solid' : 'link'" arrow
				>
					{{ $t('wink.match') }}
				</IwButton>
				<IwButton variant="link" :to="$path('/staff/apply')" arrow>
					{{ $t('wink.apply') }}
				</IwButton>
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
.host-section.adjacent { padding-top: 0; }
.host-section .actions { gap: 4px 14px; padding: 10px 22px; background: var(--iw-mist); border-radius: var(--iw-r-card); }
.host-section .actions span { display: flex; align-items: center; gap: 10px; font-size: var(--iw-small); }
.host-section .actions span svg { color: var(--iw-brand); }
.host-section .actions a:last-child { margin-left: auto; }
@media (min-width: 721px) {
	.notes :deep(.track) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	.notes .post img { aspect-ratio: 1.65; }
}
@media (max-width: 720px) {
	.host-section .actions { padding: 16px 18px 10px; flex-direction: column; align-items: start; }
	.host-section .actions a:last-child { margin-left: 0; border-top: 1px solid var(--iw-border); width: 100%; justify-content: start; }
}
</style>
