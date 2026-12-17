<script setup lang="ts">
defineOptions({ name: 'IwCard' })
withDefaults(defineProps<{
	to: string
	title: string
	action?: string
	heading?: 'h2' | 'h3' | 'h4'
}>(), { heading: 'h3' })
</script>

<template>
	<NuxtLink :to="to" class="iw-card">
		<div v-if="$slots.media" class="iw-photo">
			<slot name="media"></slot>
		</div>
		<component :is="heading" class="iw-title">
			{{ title }}
		</component>
		<slot></slot>
		<span v-if="action" class="iw-link">{{ action }} <IwIcon name="out" /></span>
	</NuxtLink>
</template>
