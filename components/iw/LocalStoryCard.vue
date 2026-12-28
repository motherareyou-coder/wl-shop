<script setup lang="ts">
import type { LocalStory } from '~/composables/useTravelCatalog'

defineOptions({ name: 'IwLocalStoryCard' })
const props = defineProps<{ note: LocalStory, place?: string }>()
const link = computed(() => $path(`/stories/${props.note.id}`))
</script>

<template>
	<article class="lo-note">
		<NuxtLink v-if="note.images[0]" class="lo-photo" :to="link">
			<TripPhoto :src="note.images[0]" :alt="note.title || place || note.author || $t('explore.local')" />
			<span v-if="place" class="lo-place"><IwIcon name="pin" /> {{ place }}</span>
		</NuxtLink>
		<div class="lo-details">
			<div class="lo-credit">
				<NuxtLink class="lo-byline" :to="$path(`/staff/${note.providerId}`)">
					<TripPhoto v-if="note.avatar" class="lo-note__avatar" :src="note.avatar" alt="" sizes="40px" />
					<IwIcon v-else name="person" />
					<strong>{{ note.author }}</strong>
				</NuxtLink>
				<time>{{ note.date }}</time>
			</div>
			<NuxtLink class="lo-read" :to="link">
				<h3 v-if="note.title">
					{{ note.title }}
				</h3>
				<p>{{ note.text.split(/\r?\n/)[0] }}</p>
			</NuxtLink>
			<div class="lo-last">
				<span class="lo-reactions"><IwIcon name="heart" /> {{ note.likes }} <IwIcon name="chat" /> {{ note.commentCount }}</span>
				<NuxtLink class="link" :to="link">
					{{ $t('explore.read') }} <IwIcon name="right" />
				</NuxtLink>
			</div>
		</div>
	</article>
</template>

<style scoped>
.lo-note__avatar { width: 40px; height: 40px; object-fit: cover; border-radius: 50%; }
.lo-note { min-width: 0; overflow-wrap: anywhere; }
.lo-credit { gap: var(--iw-space-2); flex-wrap: wrap; }
.lo-read p { display: -webkit-box; overflow: hidden; -webkit-line-clamp: 3; -webkit-box-orient: vertical; }
</style>
