<script setup lang="ts">
import type { BookingLine } from '~/types/travel'
import { bookingAmount } from '~/utils/money'

defineOptions({ name: 'IwServiceLine' })
const props = defineProps<{ line: BookingLine, currency?: string | null, allowPayment: boolean, order: boolean, preOrderId: number, status: number, supportPath?: string }>()
defineEmits<{ report: [line: BookingLine] }>()
const { t } = useI18n()
const { date, period, field } = useBookingLabels()
const unit = computed(() => props.line.currency ?? props.currency)
const canReport = computed(() => {
	const line = props.line
	return props.order && Number(line.lineType) !== 1 && Number(line.lineStatus) === 5
		&& Number(line.paymentType) === 2
		&& (!line.remainingConfirmedTime || Number(line.remainingAuditStatus) === 2)
})
const amounts = computed(() => {
	const line = props.line
	const deposit = Number(line.paymentType) === 2
	return [
		{ label: t('travel.preorder.payMethod'), value: line.paymentType ? field('pt', line.paymentType) : '' },
		{ label: t('travel.preorder.thirdPartyPayee'), value: line.thirdPartyName },
		{ label: t('travel.preorder.prepayRatio'), value: deposit && line.prepaymentRatio != null ? `${line.prepaymentRatio}%` : '' },
		{ label: t('travel.preorder.prepayAmount'), value: deposit && line.prepaymentAmount != null ? bookingAmount(line.prepaymentAmount, unit.value) : '' },
		{ label: t('travel.preorder.remainingAmount'), value: deposit && line.remainingAmount != null ? bookingAmount(line.remainingAmount, unit.value) : '' },
		{ label: t('travel.order.remainingAudit'), value: deposit && line.remainingConfirmedTime && line.remainingAuditStatus != null ? field('audit', line.remainingAuditStatus) : '' },
		{ label: t('travel.order.auditRemark'), value: deposit && line.remainingAuditStatus === 2 ? line.remainingAuditRemark : undefined },
	]
})
</script>

<template>
	<article class="iw-panel booking-stack">
		<div class="booking-row">
			<h2 class="iw-title">
				{{ line.destination || field('lt', line.lineType) }}
			</h2>
			<span v-if="line.lineStatus != null" class="booking-status">{{ field('line', line.lineStatus) }}</span>
		</div>
		<p class="booking-meta">
			<span v-if="line.destination">{{ field('lt', line.lineType) }} · </span>{{ period(line.startDate, line.endDate) }}
		</p>
		<p v-if="line.ownItineraryDesc" class="booking-copy">
			{{ line.ownItineraryDesc }}
		</p>
		<IwItinerary v-if="line.itineraryDetail" :detail="line.itineraryDetail" />
		<div v-if="line.assignments?.length" class="schedule">
			<div v-for="slot in line.assignments" :key="slot.id" class="booking-row">
				<div>
					<strong>{{ date(slot.serviceDate) }} · {{ field('ts', slot.timeSlot) }}</strong>
					<p class="booking-meta">
						<span v-if="slot.serviceType">{{ slot.serviceType }} · </span>{{ slot.serviceProviderId ? `${t('travel.preorder.staffNo')} #${slot.serviceProviderId}` : t('travel.preorder.toBeAssigned') }}
					</p>
				</div>
				<span v-if="slot.actualPrice != null">{{ bookingAmount(slot.actualPrice, slot.currency ?? unit) }}</span>
			</div>
		</div>
		<IwFacts v-if="amounts.some(a => a.value)" :items="amounts" />
		<div v-if="line.amount != null" class="booking-total booking-row">
			<span>{{ t('travel.preorder.amount') }}</span>
			<strong>{{ bookingAmount(line.amount, unit) }}</strong>
		</div>
		<div v-if="!order && allowPayment && canPayLine(status, line)">
			<IwButton arrow :to="`${$path(`/user/payment/${line.id}`)}?preOrderId=${preOrderId}`">
				{{ t(line.paymentType === 2 ? 'iw.member.deposit' : 'travel.preorder.goPay') }}
			</IwButton>
		</div>
		<div v-if="canReport">
			<IwButton variant="outline" @click="$emit('report', line)">
				{{ t('iw.member.balance') }}
			</IwButton>
		</div>
		<div v-if="supportPath">
			<IwButton variant="link" arrow :to="$path(`${supportPath}&lineId=${line.id}`)">
				{{ t('travelSupport.helpLine') }}
			</IwButton>
		</div>
	</article>
</template>

<style scoped>
.schedule { padding: 4px 16px; border-radius: var(--iw-r-control); background: var(--iw-mist); }
.schedule .booking-row { padding-block: 12px; }
.schedule .booking-row + .booking-row { border-top: 1px solid var(--iw-border); }
</style>
