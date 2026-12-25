<script setup lang="ts">
import type { WinkDestination } from '~/composables/useTravelCatalog'

defineOptions({ name: 'IwDestinationCards' })
const props = defineProps<{ items: WinkDestination[], directory?: boolean }>()
const meta = await useFileMetaMap(props.items.map(place => place.picUrl))
</script>

<template>
	<div class="places" :class="{ directory }">
		<NuxtLink v-for="place in items" :key="place.id" :to="$path(destinationPath(place))" class="place">
			<TripPhoto v-if="place.picUrl" :src="place.picUrl" :alt="meta[place.picUrl]?.alt || place.name" :sizes="directory ? '(max-width: 720px) 90vw, (max-width: 1024px) 48vw, 30vw' : '(max-width: 1024px) 46vw, 22vw'" />
			<div>
				<component :is="directory ? 'h2' : 'h3'" class="iw-title">
					{{ place.name }} <IwIcon name="out" />
				</component>
				<span v-if="place.description">{{ place.description }}</span>
			</div>
		</NuxtLink>
	</div>
</template>

<style scoped>
.places { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--iw-gap, 22px); }
.place { position: relative; isolation: isolate; display: flex; align-items: end; overflow: hidden; border-radius: var(--iw-r-card); background: var(--iw-brand); min-height: clamp(235px, 20vw, 330px); }
.place img, .place::after { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -2; object-fit: cover; transition: transform .6s ease; }
.place::after { content: ''; z-index: -1; background: linear-gradient(180deg,transparent 19%, #09292143 45%, #092921de); }
.place > div { padding: clamp(18px, 2vw, 34px); color: white; width: 100%; }
.place .iw-title { display: flex; justify-content: space-between; align-items: center; color: inherit; font-size: clamp(1.35rem, 1.9vw, 2rem); }
.place span { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; margin-top: 7px; font-size: var(--iw-small); }
@media (prefers-reduced-motion: no-preference) and (hover: hover) { .place:hover img { transform: scale(1.045); } }
.places:not(.directory) .place { width: 100%; min-width: 0; min-height: 196px; aspect-ratio: 1.25; }
.places:not(.directory) .place::after { background: linear-gradient(0deg, #051815e6, #05181587 28%, transparent 68%); }
.places:not(.directory) .place > div { padding: 22px; }
@media (min-width: 1025px) {
	.places:not(.directory) { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; }
}
@media (min-width: 1025px) and (max-width: 1199px) {
	.places:not(.directory) .place { aspect-ratio: 1; }
	.places:not(.directory) .place > div { padding: 16px; }
}
@media (max-width: 1024px) {
	.places { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
	.places:not(.directory) .place { aspect-ratio: 1.6; }
}
@media (max-width: 720px) {
	.places.directory { grid-template-columns: 100%; }
	.places:not(.directory) { gap: 12px; }
	.places:not(.directory) .place { aspect-ratio: .92; min-height: 174px; }
	.places:not(.directory) .place > div { padding: clamp(12px, 3.8vw, 20px); }
	.places:not(.directory) .iw-title { font-size: clamp(1rem, 4.7vw, 1.35rem); }
	.places:not(.directory) span { font-size: 13px; line-height: 1.4; }
}
@media (max-width: 359px) {
	.places:not(.directory) .iw-title .ic { display: none; }
}
</style>
