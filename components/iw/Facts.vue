<script setup lang="ts">
defineOptions({ name: 'IwFacts' })
defineProps<{ items: { label: string, value?: string | number | null }[], stacked?: boolean }>()
</script>

<template>
	<dl class="facts" :class="{ stacked }">
		<template v-for="item in items" :key="item.label">
			<div v-if="item.value != null && item.value !== ''">
				<dt>{{ item.label }}</dt>
				<dd>{{ item.value }}</dd>
			</div>
		</template>
	</dl>
</template>

<style scoped>
.facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px var(--iw-gutter); margin: 0; }
dt { color: var(--iw-muted); font-size: var(--iw-small); }
dd { margin: 3px 0 0; overflow-wrap: anywhere; font-weight: var(--iw-medium); white-space: pre-line; }
.stacked { display: flex; flex-direction: column; gap: 12px; }
.stacked div { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.stacked dd { text-align: right; margin: 0; }
@media (max-width: 720px) {
	.facts { grid-template-columns: minmax(0, 1fr); gap: 12px; }
}
</style>
