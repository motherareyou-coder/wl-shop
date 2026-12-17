<script setup lang="ts">
defineOptions({ name: 'IwButton' })

const props = withDefaults(defineProps<{
	to?: string
	variant?: 'solid' | 'outline' | 'link'
	type?: 'button' | 'submit' | 'reset'
	loading?: boolean
	disabled?: boolean
	arrow?: boolean
}>(), { variant: 'solid', type: 'button' })

const classes = computed(() => props.variant === 'link' ? 'iw-link' : ['iw-action', { 'iw-action--outline': props.variant === 'outline' }])
</script>

<template>
	<NuxtLink v-if="to && !disabled && !loading" :to="to" :class="classes">
		<slot></slot>
		<IwIcon v-if="arrow" name="right" />
	</NuxtLink>
	<button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading">
		<slot></slot>
		<IwIcon v-if="arrow && !loading" name="right" />
	</button>
</template>
