<script setup lang="ts">
defineOptions({ name: 'IwRecords' })
const props = withDefaults(defineProps<{
	pending: boolean
	error: boolean
	page: number
	data?: { list?: unknown[], total?: number } | null
	size?: number
	empty: string
	to?: string
	action?: string
}>(), { size: 10 })
defineEmits<{ retry: [], change: [page: number] }>()
const count = computed(() => Math.ceil((props.data?.total || 0) / props.size))
</script>

<template>
	<IwLoadState :pending="pending" :error="error" @retry="$emit('retry')">
		<slot v-if="data?.list?.length"></slot>
		<IwEmptyList v-else-if="to && action" :to="to" :title="empty" :action="action" />
		<p v-else class="iw-panel booking-meta" role="status">
			{{ empty }}
		</p>
		<IwPager :page="page" :count="count" @change="$emit('change', $event)" />
	</IwLoadState>
</template>
