<script setup lang="ts">
import type { CombinationRecord } from '~/types'

defineOptions({ name: 'CombinationRecord' })
const props = defineProps<{ activityId: number, disabled: boolean }>()
defineEmits<{ join: [id: number] }>()
const { data } = await useAPI<CombinationRecord[]>('promotion/combination-record/get-head-list', { params: { activityId: props.activityId, status: 0, count: 5 }, transform: rows => rows || [] })
</script>

<template>
	<div v-if="data?.length" class="booking-stack">
		<div v-for="row in data" :key="row.id" class="booking-row">
			<span>{{ $t('offers.need', { n: Math.max(0, row.userSize - row.userCount) }) }}</span>
			<IwButton variant="link" :disabled="disabled || row.userCount >= row.userSize" @click="$emit('join', row.id)">
				{{ $t('offers.join') }}
			</IwButton>
		</div>
	</div>
</template>
