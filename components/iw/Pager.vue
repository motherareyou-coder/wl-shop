<script setup lang="ts">
defineOptions({ name: 'IwPager' })
defineProps<{ page: number, count: number }>()
defineEmits<{ change: [page: number] }>()
</script>

<template>
	<div v-if="count > 1 || page > 1" class="pager">
		<IwButton variant="outline" :disabled="page <= 1" @click="$emit('change', page - 1)">
			{{ $t('iw.member.previous') }}
		</IwButton>
		<span role="status">{{ $t('iw.member.page', { page, count: Math.max(count, page) }) }}</span>
		<IwButton variant="outline" :disabled="page >= count" @click="$emit('change', page + 1)">
			{{ $t('iw.member.next') }}
		</IwButton>
	</div>
</template>

<style scoped>
.pager { display: flex; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; margin-top: var(--iw-padding); font-size: var(--iw-small); }
.pager .iw-action { padding-inline: 14px; }
</style>
