<script setup lang="ts">
defineOptions({ name: 'IwSupportEvidence' })
defineProps<{ invalid: boolean }>()
const model = defineModel<string>({ required: true })
</script>

<template>
	<div>
		<IwInput
			v-model="model" :label="$t('travelSupport.evidence')" maxlength="1000" autocomplete="off"
			:error="invalid ? $t('travelSupport.evidenceError') : ''"
		/>
		<p class="booking-meta">
			{{ $t('travelSupport.evidenceHint') }}
		</p>
	</div>
</template>

<style scoped>
p { margin-top: var(--iw-space-2); }
</style>
