<script setup lang="ts">
defineOptions({ name: 'IwChoices' })
defineProps<{
	label: string
	items: ReadonlyArray<{ key: string, label: string }>
	tabs?: boolean
}>()
const model = defineModel<string>({ required: true })
</script>

<template>
	<div role="group" :aria-label="label" class="choices" :class="{ tabs }">
		<button
			v-for="item in items" :key="item.key" type="button"
			:class="tabs ? 'iw-tab' : 'iw-choice'"
			:aria-pressed="model === item.key" @click="model = item.key"
		>
			<slot :item="item">
				{{ item.label }}
			</slot>
		</button>
	</div>
</template>

<style scoped>
.choices { display: flex; flex-wrap: wrap; gap: var(--iw-space-2); }
.tabs { gap: 4px var(--iw-space-5); border-bottom: 1px solid var(--iw-border); }
</style>
