<script setup lang="ts">
defineOptions({ name: 'IwQuantity' })
const props = defineProps<{ modelValue: number, max?: number, disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [count: number] }>()
function update(event: Event) {
	const input = event.target as HTMLInputElement
	const value = Math.min(props.max ?? Number.MAX_SAFE_INTEGER, Math.max(1, Math.trunc(Number(input.value))))
	input.value = String(props.modelValue)
	if (Number.isSafeInteger(value) && value > 0 && value !== props.modelValue)
		emit('update:modelValue', value)
}
</script>

<template>
	<div class="qty" role="group" :aria-label="$t('iw.shop.qty')">
		<button type="button" :disabled="disabled || modelValue <= 1" :aria-label="$t('iw.shop.decrease')" @click="emit('update:modelValue', modelValue - 1)">
			−
		</button>
		<input :value="modelValue" type="number" inputmode="numeric" min="1" :max="max" :aria-label="$t('iw.shop.qty')" :disabled="disabled" @change="update">
		<button type="button" :disabled="disabled || (max != null && modelValue >= max)" :aria-label="$t('iw.shop.increase')" @click="emit('update:modelValue', modelValue + 1)">
			+
		</button>
	</div>
</template>

<style scoped>
.qty { display:inline-flex; align-items:center; border:1px solid var(--iw-border); border-radius:var(--iw-r-control); background:var(--iw-surface); }
button, input { border:0; background:transparent; color:inherit; text-align:center; width:var(--iw-target); height:var(--iw-target); padding:0; }
input { appearance:textfield; font-variant-numeric:tabular-nums; }
input::-webkit-inner-spin-button { appearance:none; }
button { cursor:pointer; font-size:1.35rem; color:var(--iw-brand); }
button:disabled { color:var(--iw-disabled-ink); opacity:.5; cursor:default; }
</style>
