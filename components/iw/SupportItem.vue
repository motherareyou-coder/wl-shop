<script setup lang="ts">
import type { SupportItem } from '~/types/travel-support'
import { bookingAmount } from '~/utils/money'

defineOptions({ name: 'IwSupportItem' })
const props = defineProps<{ item: SupportItem, currency?: string | null }>()
const { date, field } = useBookingLabels()
const { t, te } = useI18n()
function host(name?: string, id?: number) {
	return name?.trim() || (id ? `${t('travel.preorder.staffNo')} #${id}` : '')
}
const arranged = computed(() => {
	const item = props.item
	return [
		date(item.newDate),
		item.newSlot ? field('ts', item.newSlot) : '',
		host(item.newProviderName, item.newProviderId),
	].filter(Boolean).join(' · ')
})
const amounts = computed(() => {
	const item = props.item
	const currency = item.currency ?? props.currency
	const refundKey = `travelSupport.refundState.${item.refundStatus}`
	const hasRefund = item.onlineAmount > 0 || item.offlineAmount > 0
	const refundStatus = item.refundStatus
		? t(te(refundKey) ? refundKey : 'travelSupport.refundState.UNKNOWN')
		: item.status === 'EXECUTING' ? t('travelSupport.refundState.PENDING') : ''
	return [
		{ label: t('travelSupport.changeTo'), value: arranged.value },
		{ label: t((item.priceDelta || 0) > 0 ? 'travelSupport.additional' : 'travelSupport.difference'), value: item.priceDelta ? bookingAmount(Math.abs(item.priceDelta), currency) : '' },
		{ label: t('travelSupport.online'), value: item.onlineAmount ? bookingAmount(item.onlineAmount, currency) : '' },
		{ label: t(item.advance ? 'travelSupport.advance' : 'travelSupport.offline'), value: item.offlineAmount ? bookingAmount(item.offlineAmount, currency) : '' },
		{ label: t('travelSupport.compensation'), value: item.compensation ? bookingAmount(item.compensation, currency) : '' },
		{ label: t('travelSupport.coupon'), value: item.coupon },
		{ label: t('travelSupport.refund'), value: hasRefund ? refundStatus : '' },
	].filter(row => row.value)
})
</script>

<template>
	<article class="booking-stack outcome">
		<div>
			<div class="booking-row">
				<span class="booking-meta">{{ t('travelSupport.service', { id: item.id }) }}</span>
				<span v-if="item.rating" class="booking-status">{{ t('travelSupport.score', { rating: item.rating }) }}</span>
				<span v-else class="booking-status">{{ t(`travelSupport.item.${item.status}`) }}</span>
			</div>
			<h3>
				<span v-if="item.destination">{{ item.destination }} · </span>{{ field('lt', item.lineType) }}
			</h3>
			<p class="booking-meta">
				{{ date(item.serviceDate) }}<span v-if="item.timeSlot"> · {{ field('ts', item.timeSlot) }}</span>
				<span v-if="item.providerName || item.providerId"> · {{ host(item.providerName, item.providerId) }}</span>
			</p>
		</div>
		<p v-if="item.solution" class="booking-copy">
			{{ item.solution }}
		</p>
		<strong v-if="item.cancelService">{{ t(item.status === 'DONE' ? 'travelSupport.cancelled' : 'travelSupport.cancelService') }}</strong>
		<IwFacts v-if="amounts.length" :items="amounts" stacked />
	</article>
</template>

<style scoped>
.outcome { padding-block-start: var(--iw-space-4); border-top: 1px solid var(--iw-border); }
.outcome h3 { font-size: var(--iw-lead); margin-block: var(--iw-space-2); }
</style>
