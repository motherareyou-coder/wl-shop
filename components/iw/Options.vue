<script setup lang="ts">
defineOptions({ name: 'IwOptions' })
defineProps<{
	label: string
	optional?: boolean
	items: ReadonlyArray<{
		key: string
		icon: 'case' | 'family' | 'culture' | 'camera' | 'heart' | 'temple' | 'spark'
	}>
}>()
const model = defineModel<string>({ required: true })
</script>

<template>
	<div class="options" role="group" :aria-label="label">
		<button
			v-for="item in items" :key="item.key" type="button" class="iw-choice"
			:aria-pressed="model === item.key" @click="model = optional && model === item.key ? '' : item.key"
		>
			<IwIcon :name="item.icon" />
			<span>
				<b>{{ $t(`iw.${item.key}`) }}</b>
				<small>{{ $t(`iw.${item.key}Text`) }}</small>
			</span>
		</button>
	</div>
</template>

<style scoped>
.options { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; }
.options button { justify-content: flex-start; padding: 16px 14px; gap: 14px; text-align: start; }
.options svg { width: 24px; height: 24px; color: var(--iw-brand); }
small { display: block; font-size: .8125rem; color: var(--iw-muted); margin-top: 4px; font-weight: var(--iw-regular); }
@media (max-width: 1440px) {
	.options button { padding: 14px 12px; gap: 10px; }
}
@media (max-width: 1024px) {
	.options button { display: block; padding: 12px; }
	.options svg { margin-bottom: 8px; }
}
</style>
