<script setup lang="ts">
import type { SupportAction, SupportMessage, SupportTicket } from '~/types/travel-support'

defineOptions({ name: 'TravelSupportDetail' })
definePageMeta({ layout: 'travel', title: 'Support request' })
const { t } = useI18n()
useSEO({ title: t('travelSupport.title'), noIndex: true })
const id = parseRouteId(useRoute().params.id) || 0
const { act } = useTravelSupport()
const dayjs = useDayjs()
function time(value: string) {
	return dayjs(value).isValid() ? dayjs(value).format('D MMM YYYY · HH:mm') : value
}

function messageText(item: SupportMessage) {
	if (item.role === 'MEMBER' && item.content === item.eventType) {
		if (item.eventType === 'ACCEPT')
			return t('travelSupport.accepted')
		if (item.eventType === 'WITHDRAW')
			return t('travelSupport.withdrawn')
		if (item.eventType === 'CLOSE')
			return t('travelSupport.closed')
	}
	return item.content
}

const endpoint = 'travel/after-sale/get'
const { data, pending, error, refresh } = await useMemberRecord<SupportTicket>(endpoint, id)
const ticket = computed(() => data.value?.record)
const { data: config, pending: loadingConfig, error: configError, refresh: reloadConfig } = await useTravelSupportConfig(ticket.value?.preOrderId)
const available = computed(() => ticket.value?.actions || [])
const decisions = computed(() => available.value.filter(action => ['ACCEPT', 'APPEAL', 'CLOSE', 'WITHDRAW'].includes(action)))
const review = computed(() => ticket.value?.kind === 'REVIEW')
const bookingPath = computed(() => ticket.value?.orderId
	? `/user/travel-order/${ticket.value.orderId}`
	: `/user/preorder/${ticket.value?.preOrderId}`)
const reply = ref('')
const evidence = ref('')
const appeal = ref('')
const appealEvidence = ref('')
const dialog = ref(false)
const decision = ref<Exclude<SupportAction, 'MESSAGE'>>('ACCEPT')
const busy = ref(false)
const checking = ref(false)
const refreshError = ref(false)
const feedback = ref('')
const failure = ref('')
const replyError = ref('')
const invalidEvidence = computed(() => invalidSupportEvidence(evidence.value))
const invalidAppeal = computed(() => invalidSupportEvidence(appealEvidence.value))

// Keep messages in progress while refreshing a ticket. Never submit an action on a newly changed proposal.
async function check() {
	if (checking.value || !ticket.value)
		return
	checking.value = true
	try {
		const current = await $api<SupportTicket | null>(endpoint, { params: { id } })
		if (!current || current.id !== id)
			throw new Error('Missing or incorrect ticket')
		if (dialog.value && (current.version !== ticket.value?.version || !current.actions.includes(decision.value))) {
			dialog.value = false
			failure.value = t('travelSupport.stale')
		}
		data.value = { record: current }
		refreshError.value = false
	}
	catch {
		refreshError.value = true
	}
	finally {
		checking.value = false
	}
}

let timer: ReturnType<typeof setInterval>
function poll() {
	if (import.meta.client && document.visibilityState === 'visible' && !busy.value && !refreshError.value && available.value.length)
		check()
}
onMounted(() => {
	timer = setInterval(poll, 30000)
	document.addEventListener('visibilitychange', poll)
})
onBeforeUnmount(() => {
	clearInterval(timer)
	document.removeEventListener('visibilitychange', poll)
})

function ask(action: SupportAction) {
	if (busy.value || checking.value || refreshError.value || action === 'MESSAGE' || !available.value.includes(action))
		return
	failure.value = feedback.value = ''
	decision.value = action
	dialog.value = true
}
async function send(action: SupportAction) {
	const ticketNow = ticket.value
	if (!ticketNow || busy.value || checking.value || refreshError.value || !available.value.includes(action))
		return
	failure.value = feedback.value = ''
	const isReply = action === 'MESSAGE'
	const errorMessage = isReply ? replyError : failure
	errorMessage.value = ''
	const isAppeal = action === 'APPEAL'
	const content = isReply ? reply.value.trim() : isAppeal ? appeal.value.trim() : ''
	const proof = isReply ? evidence.value.trim() : isAppeal ? appealEvidence.value.trim() : ''
	if ((isReply || isAppeal) && !content) {
		errorMessage.value = t('travelSupport.explain')
		return
	}
	if (invalidSupportEvidence(proof)) {
		errorMessage.value = t('travelSupport.evidenceError')
		return
	}
	busy.value = true
	try {
		const ok = await act({ id, version: ticketNow.version, action, content: content || undefined, evidence: proof || undefined })
		if (!ok)
			throw new Error('Action was not confirmed')
		dialog.value = false
		if (isReply) {
			reply.value = evidence.value = ''
			feedback.value = t('travelSupport.sent')
		}
		if (isAppeal)
			appeal.value = appealEvidence.value = ''
	}
	catch {
		errorMessage.value = t('travelSupport.failedAction')
	}
	finally {
		await check()
		busy.value = false
	}
}
</script>

<template>
	<IwAccount
		:back="$path('/user/travel-support')" :back-label="t('travelSupport.title')"
		:title="ticket ? t(`travelSupport.kind.${ticket.kind}`) : t('travelSupport.title')"
		:label="ticket ? t('travelSupport.number', { id: ticket.id }) : undefined"
	>
		<template #actions>
			<IwButton v-if="ticket" variant="outline" :to="$path(bookingPath)" arrow>
				{{ t('travelSupport.viewBooking') }} · {{ ticket.bookingNo }}
			</IwButton>
		</template>
		<IwLoadState :pending="pending" :error="!!error" :missing="!ticket" @retry="refresh()">
			<div v-if="ticket" class="booking-stack">
				<IwSupportContact
					v-if="ticket.kind === 'URGENT'" :config="config" :pending="loadingConfig"
					:error="!!configError" @retry="reloadConfig()"
				/>
				<section class="iw-panel booking-stack next">
					<div class="booking-row">
						<h2 class="iw-title">
							{{ t(review ? 'travelSupport.kind.REVIEW' : 'travelSupport.progress') }}
						</h2>
						<span class="booking-status">{{ t(`travelSupport.status.${ticket.status}`) }}</span>
					</div>
					<p role="status">
						{{ t(supportProgressKey(ticket)) }}
					</p>
					<div class="booking-row">
						<span class="booking-meta">{{ t('travelSupport.updated', { time: time(ticket.updatedAt) }) }}</span>
						<IwButton variant="link" :loading="checking" :disabled="busy" @click="check">
							{{ t('travelSupport.reload') }}
						</IwButton>
					</div>
				</section>
				<IwNotice v-if="refreshError" kind="error" :message="t('travelSupport.refreshError')" @retry="check" />
				<div class="booking-columns">
					<section class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('travelSupport.outcomes') }}
						</h2>
						<p v-if="ticket.rule && !review" class="booking-copy booking-meta">
							{{ ticket.rule }}
						</p>
						<IwSupportItem v-for="item in ticket.items" :key="item.id" :item="item" :currency="ticket.currency" />
						<p v-if="ticket.kind === 'REFUND' || ticket.items.some(item => item.offlineAmount || item.onlineAmount)" class="booking-meta">
							{{ t('travelSupport.refundHint') }}
						</p>
						<strong v-if="ticket.expiresAt && ticket.status === 'PROPOSED'">
							{{ t('travelSupport.expires', { time: time(ticket.expiresAt) }) }}
						</strong>
						<div v-if="decisions.length" class="booking-actions">
							<IwButton
								v-for="action in decisions" :key="action" :variant="action === 'WITHDRAW' ? 'link' : action === 'APPEAL' ? 'outline' : 'solid'"
								:disabled="busy || checking || refreshError" @click="ask(action)"
							>
								{{ t(`travelSupport.action.${action}`) }}
							</IwButton>
						</div>
						<p v-if="!dialog && failure" role="alert" class="iw-error">
							{{ failure }}
						</p>
					</section>
					<section class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('travelSupport.messages') }}
						</h2>
						<strong>{{ ticket.reason }}</strong>
						<ol class="booking-stack">
							<li v-if="!ticket.messages.some(item => item.eventType === 'CREATE')" class="message member">
								<p class="booking-meta">
									{{ t('travelSupport.original') }} · {{ time(ticket.createdAt) }}
								</p>
								<p class="booking-copy">
									{{ ticket.content }}
								</p>
							</li>
							<li v-for="item in ticket.messages" :key="item.id" class="message" :class="{ member: item.role === 'MEMBER' }">
								<p class="booking-meta">
									{{ t(`travelSupport.role.${item.role}`) }} · {{ time(item.createdAt) }}
								</p>
								<p class="booking-copy">
									{{ messageText(item) }}
								</p>
								<p v-if="item.evidence" class="booking-meta">
									{{ item.evidence }}
								</p>
							</li>
						</ol>
						<form v-if="available.includes('MESSAGE')" class="booking-stack" @submit.prevent="send('MESSAGE')">
							<IwInput v-model="reply" type="textarea" required rows="4" maxlength="3000" :label="t('travelSupport.reply')" />
							<IwSupportEvidence v-model="evidence" :invalid="invalidEvidence" />
							<p v-if="replyError" role="alert" class="iw-error">
								{{ replyError }}
							</p>
							<p v-if="feedback" role="status">
								{{ feedback }}
							</p>
							<IwButton type="submit" :disabled="checking || refreshError" :loading="busy">
								{{ t('travelSupport.action.MESSAGE') }}
							</IwButton>
						</form>
					</section>
				</div>
				<IwDialog v-model="dialog" :title="t(`travelSupport.action.${decision}`)">
					<form class="booking-stack" @submit.prevent="send(decision)">
						<p>{{ t(`travelSupport.confirm.${decision}`) }}</p>
						<template v-if="decision === 'APPEAL'">
							<IwInput v-model="appeal" :label="t('travelSupport.appealReason')" type="textarea" required rows="4" maxlength="3000" />
							<IwSupportEvidence v-model="appealEvidence" :invalid="invalidAppeal" />
						</template>
						<p v-if="failure || refreshError" role="alert" class="iw-error">
							{{ failure || t('travelSupport.refreshError') }}
						</p>
						<div class="booking-actions">
							<IwButton v-if="refreshError" variant="link" :loading="checking" @click="check">
								{{ t('travelSupport.reload') }}
							</IwButton>
							<IwButton type="submit" :disabled="checking || refreshError" :loading="busy">
								{{ t(`travelSupport.action.${decision}`) }}
							</IwButton>
							<IwButton variant="link" :disabled="busy" @click="dialog = false">
								{{ t('travelSupport.cancel') }}
							</IwButton>
						</div>
					</form>
				</IwDialog>
			</div>
		</IwLoadState>
	</IwAccount>
</template>

<style scoped>
.iw-panel.next { background: var(--iw-mist); box-shadow: none; gap: var(--iw-space-3); }
ol { list-style: none; margin: 0; padding: 0; }
.message { padding: var(--iw-space-4); border: 1px solid var(--iw-border); border-radius: var(--iw-r-control); }
.message.member { background: var(--iw-mist); border-color: transparent; }
.message > p + p { margin-top: var(--iw-space-2); }
</style>
