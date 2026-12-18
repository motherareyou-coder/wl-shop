<script setup lang="ts">
import { parseItinerary } from '~/types/travel'

defineOptions({ name: 'IwItinerary' })
const props = defineProps<{ detail?: string }>()
const days = computed(() => parseItinerary(props.detail))
</script>

<template>
	<ol v-if="days.length">
		<li v-for="(day, index) in days" :key="index">
			<span class="iw-label">{{ $t('iw.member.day', { n: day.day || index + 1 }) }}</span>
			<div>
				<strong v-if="day.title">{{ day.title }}</strong>
				<p v-if="day.desc" class="booking-copy">
					{{ day.desc }}
				</p>
			</div>
		</li>
	</ol>
</template>

<style scoped>
ol { list-style: none; padding: 0; margin: 0; }
li { display: grid; grid-template-columns: 76px minmax(0,1fr); gap: 8px; align-items: baseline; padding-block: 16px; border-top: 1px solid var(--iw-border); }
li:last-child { padding-bottom: 0; }
strong { font-weight: var(--iw-bold); }
p { color: var(--iw-muted); }
@media (max-width: 720px) {
	li { grid-template-columns: minmax(0,1fr); }
}
</style>
