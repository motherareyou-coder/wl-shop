<script setup lang="ts">
defineOptions({ name: 'IwRail' })
defineProps<{ label: string }>()
const track = ref<HTMLElement>()
const prev = ref(false)
const next = ref(false)

function refresh() {
	const el = track.value
	if (!el)
		return
	prev.value = el.scrollLeft > 1
	next.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
}

function move(step: number) {
	const el = track.value
	if (!el || !el.children[1])
		return
	const distance = el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left
	el.scrollBy({ left: distance * step })
}

onMounted(() => {
	const observer = new ResizeObserver(refresh)
	observer.observe(track.value!)
	onBeforeUnmount(() => observer.disconnect())
})
onUpdated(refresh)
</script>

<template>
	<div role="group" :aria-label="label">
		<div ref="track" class="iw-grid-cards track" @scroll.passive="refresh">
			<slot></slot>
		</div>
		<div v-if="prev || next" class="buttons">
			<button type="button" class="iw-icon" :disabled="!prev" :aria-label="$t('iw.previous')" @click="move(-1)">
				<IwIcon name="right" />
			</button>
			<button type="button" class="iw-icon" :disabled="!next" :aria-label="$t('iw.next')" @click="move(1)">
				<IwIcon name="right" />
			</button>
		</div>
	</div>
</template>

<style scoped>
.buttons { display: flex; justify-content: end; gap: 8px; margin-top: 12px; }
.buttons button { border: 1px solid var(--iw-border); }
.buttons button:first-child svg { transform: rotate(180deg); }
@media (max-width: 720px) {
	.iw .track { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: min(88%, 360px); overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: 6px; scrollbar-width: none; padding: 6px; margin: -6px; }
	.track :deep(> *) { scroll-snap-align: start; }
}
@media (prefers-reduced-motion: no-preference) {
	.track { scroll-behavior: smooth; }
}
</style>
