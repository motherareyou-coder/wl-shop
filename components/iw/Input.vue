<script setup lang="ts">
defineOptions({ name: 'IwInput', inheritAttrs: false })

withDefaults(defineProps<{
	label: string
	type?: 'text' | 'email' | 'tel' | 'textarea' | 'number' | 'date' | 'search'
	required?: boolean
	error?: string
	wide?: boolean
}>(), { type: 'text' })

const value = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
	<div class="iw-field" :class="{ wide }">
		<label :for="id">{{ label }} <span v-if="required" aria-hidden="true">*</span></label>
		<textarea
			v-if="type === 'textarea'"
			:id="id" v-model="value" v-bind="$attrs" class="iw-input"
			:required="required" :aria-invalid="!!error" :aria-describedby="error ? `${id}-error` : undefined"
		></textarea>
		<input
			v-else
			:id="id" v-model="value" v-bind="$attrs" :type="type" class="iw-input"
			:required="required" :aria-invalid="!!error" :aria-describedby="error ? `${id}-error` : undefined"
		>
		<span v-if="error" :id="`${id}-error`" role="alert" class="iw-error">{{ error }}</span>
	</div>
</template>

<style scoped>
.iw-field { min-width: 0; align-content: start; }
.wide { grid-column: 1/-1; }
textarea { resize: vertical; min-height: 100px; }
</style>
