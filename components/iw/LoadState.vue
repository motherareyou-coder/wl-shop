<script setup lang="ts">
defineOptions({ name: 'IwLoadState' })
defineProps<{ pending: boolean, error: boolean, missing?: boolean }>()
defineEmits<{ retry: [] }>()
</script>

<template>
	<div v-if="pending" class="iw-panel pending" role="status" aria-busy="true">
		<span class="sr-only">{{ $t('iw.member.loading') }}</span>
		<div v-for="n in 3" :key="n"></div>
	</div>
	<div v-else-if="error" class="iw-panel" role="alert">
		<p>{{ $t('iw.member.unable') }}</p>
		<IwButton variant="link" arrow @click="$emit('retry')">
			{{ $t('iw.retryLoad') }}
		</IwButton>
	</div>
	<p v-else-if="missing" class="iw-panel" role="status">
		{{ $t('travel.common.notFound') }}
	</p>
	<slot v-else></slot>
</template>

<style scoped>
.pending { display: grid; gap: 22px; }
.pending div { background: var(--iw-mist); height: 34px; border-radius: var(--iw-r-control); }
.pending div:first-of-type { width: 45%; }
.pending div:last-of-type { width: 70%; }
</style>
