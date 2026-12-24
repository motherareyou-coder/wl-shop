<script setup lang="ts">
import type { WinkStory } from '~/composables/useTravelCatalog'

defineOptions({ name: 'IwTravelStories' })
defineProps<{ items: WinkStory[], embedded?: boolean }>()
</script>

<template>
	<section v-if="items.length" :class="embedded ? 'embedded' : 'iw-container iw-section'">
		<h2 class="iw-heading">{{ $t('wink.stories') }}</h2>
		<div class="stories">
			<NuxtLink v-for="story in items" :key="story.id" :to="$path(`/case/${story.id}`)" class="story">
				<TripPhoto v-if="story.picUrl" :src="story.picUrl" :alt="story.title" sizes="(max-width: 720px) 88vw, 24vw" />
				<div>
					<span class="iw-label">{{ $t('tour.caseDetail.verifiedOrder') }}</span>
					<h3 class="iw-title">{{ story.title }}</h3>
					<p v-if="story.introduction">{{ story.introduction }}</p>
					<span class="iw-link">{{ $t('wink.readStory') }} <IwIcon name="right" /></span>
				</div>
			</NuxtLink>
		</div>
	</section>
</template>

<style scoped>
.embedded { margin-block: 36px; }
.stories { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,460px),1fr)); gap: 24px; margin-top: 24px; }
.story { display: flex; align-items: center; overflow: hidden; background: var(--iw-sand); border-radius: var(--iw-r-card); }
.story img { object-fit: cover; width: 40%; align-self: stretch; min-height: 200px; max-height: 350px; }
.story > div { padding: clamp(20px, 2.4vw, 34px); min-width: 0; }
.story .iw-title { margin-top: 12px; }
.story p { margin-top: 10px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
.story .iw-link { margin-top: 12px; }
@media (max-width: 540px) { .story { display: block; } .story img { width: 100%; height: 200px; } }
</style>
