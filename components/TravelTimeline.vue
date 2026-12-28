<script setup lang="ts">
import type { CommunicationLog } from '~/types/travel'

defineOptions({ name: 'TravelTimeline' })
const props = defineProps<{ preOrderId: number }>()
const { t } = useI18n()
const { date } = useBookingLabels()
const { data, pending, error, refresh } = await useAPI<CommunicationLog[]>('travel/communication-log/list-by-pre-order', { params: { preOrderId: props.preOrderId } })
function label(type: CommunicationLog['type']) {
	if (!type)
		return t('iw.member.systemLog')
	if ([1, 2, 'AUTO_EMAIL', 'MANUAL_EMAIL'].includes(type))
		return t('iw.member.emailLog')
	return t([3, 'MANUAL_INPUT'].includes(type) ? 'iw.member.noteLog' : 'iw.member.systemLog')
}
</script>

<template>
	<section class="iw-panel booking-stack">
		<h2 class="iw-title">
			{{ t('iw.member.communication') }}
		</h2>
		<IwLoadState :pending="pending" :error="!!error" @retry="refresh()">
			<p v-if="!data?.length" class="booking-meta">
				{{ t('iw.member.noUpdates') }}
			</p>
			<ol v-else>
				<li v-for="item in data" :key="item.id" :class="{ incoming: [2, 'INCOMING'].includes(item.direction) }">
					<p class="booking-meta">
						{{ label(item.logType ?? item.type) }} · {{ date(item.createTime) }}
					</p>
					<strong v-if="item.subject">{{ item.subject }}</strong>
					<p class="booking-copy">
						{{ item.content }}
					</p>
					<span v-if="item.operator" class="booking-meta">{{ item.operator }}</span>
				</li>
			</ol>
		</IwLoadState>
	</section>
</template>

<style scoped>
ol { list-style: none; margin: 0 0 0 6px; padding: 0; }
li { position: relative; padding-left: 20px; border-left: 1px solid var(--iw-border); }
li::before { position: absolute; left: -5px; top: 6px; content: ''; width: 9px; height: 9px; border-radius: 50%; background: var(--iw-brand); }
li.incoming::before { background: var(--iw-muted); }
li:not(:last-child) { padding-bottom: 24px; }
.booking-copy { margin-top: 4px; }
</style>
