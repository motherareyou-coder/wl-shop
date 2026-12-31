<script setup lang="ts">
import type { WinkDestination } from '~/composables/useTravelCatalog'

defineOptions({ name: 'IwDestinationCards' })
const props = defineProps<{ items: WinkDestination[], directory?: boolean }>()
const meta = await useFileMetaMap(props.items.map(place => place.picUrl))
</script>

<template>
	<div v-if="directory" class="j-city-grid">
		<NuxtLink v-for="(place, index) in items" :key="place.id" :to="$path(destinationPath(place))" class="j-city">
			<div class="j-visual">
				<TripPhoto v-if="place.picUrl" :src="place.picUrl" :alt="meta[place.picUrl]?.alt || place.name" :eager="index === 0" sizes="(max-width: 720px) 90vw, 45vw" />
			</div>
			<div>
				<span v-if="place.description?.includes('·')" class="j-label">{{ place.description.split('·')[0] }}</span>
				<h2 class="j-heading">
					{{ place.name }}
				</h2>
				<p v-if="place.description">
					{{ place.description.split('·').slice(-1)[0] }}
				</p>
			</div>
			<span class="j-round"><IwIcon name="right" /></span>
		</NuxtLink>
	</div>
	<section v-else class="places home-places iw-container">
		<header class="section-title">
			<h2 class="iw-heading">
				{{ $t('wink.home.where') }} <span class="iw-heading__accent">{{ $t('wink.home.first') }}</span>
			</h2>
			<IwButton variant="link" :to="$path('/destinations')" arrow>
				{{ $t('wink.allPlaces') }}
			</IwButton>
		</header>
		<div class="iw-grid-cards">
			<NuxtLink v-for="place in items" :key="place.id" :to="$path(destinationPath(place))" class="place iw-photo">
				<TripPhoto v-if="place.picUrl" :src="place.picUrl" :alt="meta[place.picUrl]?.alt || place.name" sizes="(max-width: 1024px) 46vw, 22vw" />
				<div>
					<h3 class="iw-title">
						{{ place.name }}
					</h3>
					<p v-if="place.description">
						{{ place.description.split('·')[0] }}
					</p>
				</div>
				<IwIcon name="out" />
			</NuxtLink>
		</div>
	</section>
</template>
