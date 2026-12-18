<script setup lang="ts">
defineOptions({ name: 'IwEmptyList' })
defineProps<{ title: string, to: string, action: string }>()
</script>

<template>
	<div class="iw-panel empty">
		<IwIcon name="compass" />
		<h2 class="iw-title">
			{{ title }}
		</h2>
		<IwButton :to="to" arrow>
			{{ action }}
		</IwButton>
	</div>
</template>

<style scoped>
.empty { display: grid; justify-items: center; text-align: center; gap: 18px; padding-block: var(--iw-section); }
.empty > .ic { color: var(--iw-brand); width: 40px; height: 40px; }
</style>
