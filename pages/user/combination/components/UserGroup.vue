<script setup lang="ts">
import type { CombinationRecordDetail } from '~/types'

defineOptions({ name: 'OrderGroupMembers' })
const props = defineProps<{ id: number }>()
const { data } = await useMemberRecord<CombinationRecordDetail>('promotion/combination-record/get-detail', props.id)
</script>

<template>
	<div v-if="data?.record?.memberRecords?.length" class="members" :aria-label="$t('iw.shop.participants')">
		<span v-for="member in data.record.memberRecords" :key="member.id">
			<img v-if="member.avatar" :src="member.avatar" width="36" height="36" :alt="member.nickname || ''">
			<IwIcon v-else name="person" />
		</span>
	</div>
</template>

<style scoped>
.members { display:flex; flex-wrap:wrap; }
span { display:grid; place-items:center; width:36px; height:36px; color:var(--iw-brand); background:var(--iw-mist); border:2px solid var(--iw-surface); border-radius:50%; overflow:hidden; }
span + span { margin-left:-6px; }
</style>
