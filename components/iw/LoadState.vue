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
	<IwNotice v-else-if="error" kind="error" :message="$t('iw.member.unable')" @retry="$emit('retry')" />
	<IwNotice v-else-if="missing" kind="restricted" :message="$t('travel.common.notFound')" />
	<slot v-else></slot>
</template>

<style scoped>
.pending { display: grid; gap: 22px; }
.pending div { background: var(--iw-mist); height: 34px; border-radius: var(--iw-r-control); }
.pending div:first-of-type { width: 45%; }
.pending div:last-of-type { width: 70%; }
</style>
