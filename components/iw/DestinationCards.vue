<script setup lang="ts">
import type { WinkDestination } from '~/composables/useTravelCatalog'

defineOptions({ name: 'IwDestinationCards' })
const props = defineProps<{ items: WinkDestination[], directory?: boolean }>()
const meta = await useFileMetaMap(props.items.map(place => place.picUrl))
</script>

<template>
	<div class="places" :class="{ directory }">
		<NuxtLink v-for="place in items" :key="place.id" :to="$path(destinationPath(place))" class="place">
			<TripPhoto v-if="place.picUrl" :src="place.picUrl" :alt="meta[place.picUrl]?.alt || place.name" sizes="(max-width: 720px) 85vw, (max-width: 1024px) 48vw, 30vw" />
			<div>
				<component :is="directory ? 'h2' : 'h3'" class="iw-title">{{ place.name }} <IwIcon name="out" /></component>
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
@media (max-width: 1024px) { .places { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } }
@media (max-width: 720px) {
	.places { grid-template-columns: 100%; }
	.places:not(.directory) { display: flex; overflow: auto; scroll-snap-type: x mandatory; padding: 4px 0; }
	.places:not(.directory) .place { flex: none; width: 85%; scroll-snap-align: start; }
}
</style>
