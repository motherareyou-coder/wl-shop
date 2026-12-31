<script setup lang="ts">
import type { Booking } from '~/types/travel'
import type { SupportKind } from '~/types/travel-support'

defineOptions({ name: 'TravelSupportNew' })
definePageMeta({ layout: 'travel', title: 'Request help', key: route => route.fullPath })
const { t } = useI18n()
useSEO({ title: t('travelSupport.new'), noIndex: true })
const route = useRoute()
const path = useLocalePath()
const { date, period, field } = useBookingLabels()
const { create } = useTravelSupport()
const order = 'orderId' in route.query
const preOrder = 'preOrderId' in route.query
const id = order === preOrder ? 0 : parseRouteId(order ? route.query.orderId : route.query.preOrderId) || 0
const lineId = parseRouteId(route.query.lineId)
const back = id ? `/user/${order ? 'travel-order' : 'preorder'}/${id}` : '/user/travel-support'
const { data, pending, error, refresh } = await useMemberRecord<Booking>(order ? 'travel/order/get' : 'travel/pre-order/get', id)
const booking = computed(() => data.value?.record)
const converted = computed(() => !order && booking.value?.orderId)
const { data: config, pending: loadingConfig, error: configError, refresh: reloadConfig } = await useTravelSupportConfig(order ? booking.value?.preOrderId : id)

const kinds = computed(() => {
	const keys: SupportKind[] = ['CHANGE', 'REFUND', 'COMPLAINT', 'URGENT']
	if (order && booking.value?.status === 2 && booking.value.lines?.some(canRateTravelLine))
		keys.push('REVIEW')
	return keys.map(key => ({ key, label: t(`travelSupport.kind.${key}`) }))
})
const kind = ref<SupportKind>(kinds.value.find(item => item.key === route.query.kind)?.key || 'CHANGE')
const review = computed(() => kind.value === 'REVIEW')
const lines = computed(() => (booking.value?.lines || [])
	.filter(line => review.value ? canRateTravelLine(line) : line.lineStatus !== 9)
	.sort((a, b) => Number(b.id === lineId) - Number(a.id === lineId)))
// Each selection refers to exactly one assignment, or the service if it has no schedule.
const targets = computed(() => lines.value.flatMap((line) => {
	const service = [line.destination, field('lt', line.lineType)].filter(Boolean).join(' · ')
	const slots = line.lineType !== 1 && line.assignments?.length ? line.assignments : [undefined]
	return slots.map(slot => ({
		key: `${line.id}-${slot?.id || 0}`,
		lineId: line.id,
		assignmentId: slot?.id,
		service,
		detail: slot
			? [date(slot.serviceDate), field('ts', slot.timeSlot), slot.serviceProviderId ? `${t('travel.preorder.staffNo')} #${slot.serviceProviderId}` : slot.serviceType].filter(Boolean).join(' · ')
			: [period(line.startDate, line.endDate), line.thirdPartyName].filter(Boolean).join(' · '),
	}))
}))
const chosen = ref<string[]>([])
watch(targets, (values) => {
	if (chosen.value.length)
		return
	const options = lineId ? values.filter(item => item.lineId === lineId) : values
	if (options.length === 1)
		chosen.value = [options[0].key]
}, { immediate: true })
const selected = computed(() => targets.value.filter(item => chosen.value.includes(item.key)))
const ratings = reactive<Record<string, number>>({})
const ratingOptions = computed(() => Array.from({ length: 6 }, (_, value) => ({
	value,
	label: value ? t('travelSupport.score', { rating: value }) : t('travelSupport.rateHint'),
})))
const reasons = computed(() => [
	{ value: '', label: t('travelSupport.chooseReason'), disabled: true },
	...(config.value?.reasons || []).map(value => ({ value, label: value })),
])
const reason = ref('')
const content = ref('')
const evidence = ref('')
const failure = ref('')
watch(kind, () => {
	failure.value = ''
})
watch(reasons, (items) => {
	if (items.length > 1 && !items.some(item => item.value === reason.value))
		reason.value = ''
})
const defaultReason = computed(() => review.value || kind.value === 'URGENT')
const busy = ref(false)
const invalidEvidence = computed(() => !review.value && invalidSupportEvidence(evidence.value))
const alert = ref<HTMLElement>()
async function showError(text: string) {
	failure.value = text
	await nextTick()
	alert.value?.focus()
}

async function submit() {
	if (busy.value || !booking.value || converted.value)
		return
	const subject = defaultReason.value ? t(`travelSupport.kind.${kind.value}`) : reason.value.trim()
	if (!selected.value.length)
		return showError(t('travelSupport.selectService'))
	if (selected.value.length > 80)
		return showError(t('travelSupport.maxServices'))
	if (review.value && selected.value.some(item => !ratings[item.key]))
		return showError(t('travelSupport.ratingMissing'))
	if (!subject || !content.value.trim())
		return showError(t('travelSupport.required'))
	if (invalidEvidence.value)
		return showError(t('travelSupport.evidenceError'))
	busy.value = true
	failure.value = ''
	try {
		const ticket = await create({
			...(order ? { orderId: id } : { preOrderId: id }),
			kind: kind.value,
			reason: subject,
			content: content.value.trim(),
			items: selected.value.map(item => ({
				lineId: item.lineId,
				assignmentId: item.assignmentId,
				rating: review.value ? ratings[item.key] : undefined,
			})),
			evidence: review.value ? undefined : evidence.value.trim() || undefined,
		})
		if (!parseRouteId(ticket))
			return showError(t('travelSupport.error'))
		await navigateTo(path(`/user/travel-support/${ticket}`), { replace: true })
	}
	catch {
		await showError(t('travelSupport.error'))
	}
	finally {
		busy.value = false
	}
}
</script>

<template>
	<IwAccount
		:back="$path(back)" :back-label="t(id ? 'travelSupport.viewBooking' : 'travelSupport.title')"
		:title="t(review ? 'travelSupport.kind.REVIEW' : 'travelSupport.new')" :label="booking?.orderNo || booking?.no"
	>
		<template #actions>
			<IwButton :to="$path('/user/travel-support')" variant="link" arrow>
				{{ t('travelSupport.title') }}
			</IwButton>
		</template>
		<div class="booking-stack">
			<IwSupportContact
				v-if="kind === 'URGENT'" :config="config" :pending="loadingConfig" :error="!!configError" @retry="reloadConfig()"
			/>
			<IwLoadState :pending="pending" :error="!!error" :missing="!booking" @retry="refresh()">
				<IwNotice v-if="converted" :message="t('travelSupport.switchOrder')">
					<IwButton variant="link" :to="$path(`/user/travel-order/${converted}`)" arrow>
						{{ t('travelSupport.viewBooking') }}
					</IwButton>
				</IwNotice>
				<IwNotice v-else-if="!booking || !supportsTravelRequest(booking, order)" :message="t('travelSupport.inactive')" kind="restricted">
					<IwButton variant="link" :to="$path('/user/travel-support')" arrow>
						{{ t('travelSupport.title') }}
					</IwButton>
				</IwNotice>
				<form v-else class="booking-columns" :aria-busy="busy" @submit.prevent="submit">
					<div class="booking-stack">
						<section class="iw-panel booking-stack">
							<h2 class="iw-title">
								{{ t('travelSupport.category') }}
							</h2>
							<IwChoices v-model="kind" :items="kinds" :label="t('travelSupport.category')" />
							<p>{{ t(`travelSupport.hint.${kind}`) }}</p>
							<p v-if="kind === 'REFUND'" class="booking-meta">
								{{ t('travelSupport.cancelUnpaid') }}
							</p>
						</section>
						<section class="iw-panel booking-stack">
							<h2 class="iw-title">
								{{ t('travelSupport.services') }}
							</h2>
							<p class="booking-meta">
								{{ t('travelSupport.servicesHint') }} {{ t('travelSupport.specific') }}
							</p>
							<div class="services">
								<div v-for="target in targets" :key="target.key" class="service" :class="{ selected: chosen.includes(target.key) }">
									<label>
										<input v-model="chosen" :value="target.key" type="checkbox">
										<span>
											<strong>{{ target.service }}</strong>
											<span class="booking-meta">{{ target.detail }}</span>
										</span>
									</label>
									<label v-if="review && chosen.includes(target.key)" class="iw-field">
										{{ t('travelSupport.rate') }}
										<IwSelect
											:model-value="ratings[target.key] || 0" :items="ratingOptions" :label="t('travelSupport.rate')"
											@update:model-value="ratings[target.key] = $event"
										/>
									</label>
								</div>
							</div>
						</section>
					</div>
					<section class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('travelSupport.content') }}
						</h2>
						<template v-if="!defaultReason">
							<label v-if="loadingConfig || config?.reasons?.length" class="iw-field">
								{{ t('travelSupport.reason') }}
								<IwSelect v-model="reason" :label="t('travelSupport.reason')" :items="reasons" :disabled="loadingConfig" required />
							</label>
							<IwInput v-else v-model="reason" :label="t('travelSupport.subject')" required maxlength="200" />
						</template>
						<IwInput
							v-model="content" :label="t(review ? 'travelSupport.kind.REVIEW' : 'travelSupport.reply')"
							type="textarea" required rows="5" maxlength="3000"
						/>
						<IwSupportEvidence v-if="!review" v-model="evidence" :invalid="invalidEvidence" />
						<IwSupportRules v-if="kind === 'REFUND' || kind === 'CHANGE'" :config="config" />
						<IwNotice v-if="configError && !defaultReason" kind="error" :message="t('travelSupport.configError')" @retry="reloadConfig()" />
						<p v-if="failure" ref="alert" role="alert" tabindex="-1" class="iw-error">
							{{ failure }}
						</p>
						<IwButton type="submit" :loading="busy" :disabled="loadingConfig && !defaultReason" arrow>
							{{ t(review ? 'travelSupport.submitReview' : 'travelSupport.submit') }}
						</IwButton>
					</section>
				</form>
			</IwLoadState>
		</div>
	</IwAccount>
</template>

<style scoped>
.services { display: grid; gap: var(--iw-space-3); }
.service { border: 1px solid var(--iw-border); border-radius: var(--iw-r-control); min-width: 0; }
.service.selected { background: var(--iw-selected); border-color: var(--iw-brand); }
.service > label:first-child { display: flex; gap: var(--iw-space-3); align-items: center; cursor: pointer; padding: var(--iw-space-4); min-height: var(--iw-target); }
.service input { flex: none; width: 20px; height: 20px; accent-color: var(--iw-brand); }
.service .booking-meta { display: block; margin-top: var(--iw-space-1); }
.service .iw-field { padding: 0 var(--iw-space-4) var(--iw-space-4); }
</style>
