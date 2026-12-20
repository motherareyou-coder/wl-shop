<script setup lang="ts">
defineOptions({ name: 'IwInput', inheritAttrs: false })

withDefaults(defineProps<{
	label: string
	type?: 'text' | 'email' | 'tel' | 'textarea' | 'number' | 'date' | 'search' | 'password' | 'url'
	required?: boolean
	error?: string
	wide?: boolean
}>(), { type: 'text' })

const value = defineModel<string>({ required: true })
const id = useId()
const revealed = ref(false)
</script>

<template>
	<div class="iw-field" :class="{ wide }">
		<label :for="id">{{ label }} <span v-if="required" aria-hidden="true">*</span></label>
		<div v-if="type === 'password'" class="password">
			<input
				:id="id" v-model="value" v-bind="$attrs" :type="revealed ? 'text' : 'password'" class="iw-input"
				:required="required" :aria-invalid="!!error" :aria-describedby="error ? `${id}-error` : undefined"
			>
			<button type="button" class="iw-link" :aria-controls="id" :aria-pressed="revealed" @click="revealed = !revealed">
				{{ $t(revealed ? 'iw.auth.hide' : 'iw.auth.show') }}
			</button>
		</div>
		<textarea
			v-else-if="type === 'textarea'"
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
input[type=date] { min-width: 0; }
input[type=date]::-webkit-calendar-picker-indicator {
	width: var(--iw-target);
	height: var(--iw-target);
	margin: calc(-1 * var(--iw-space-3));
	margin-inline-start: 0;
	padding: 0;
	background-position: center;
	background-size: 1.125rem;
	cursor: pointer;
}
.wide { grid-column: 1/-1; }
.password { position: relative; min-width: 0; }
.password .iw-input { padding-right: 5rem; }
.password .iw-link { position: absolute; top: 50%; transform: translateY(-50%); right: 4px; padding-inline: 10px; }
textarea { resize: vertical; min-height: 100px; }
</style>
