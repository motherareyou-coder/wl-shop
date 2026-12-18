<script setup lang="ts">
import type { Booking } from '~/types/travel'
import { fmtYuan } from '~/types/travel'

defineOptions({ name: 'TravelPayment' })
definePageMeta({ layout: 'travel', title: 'Payment', key: route => route.fullPath.split('#')[0] })
const { t } = useI18n()
useSEO({ title: t('travel.payment.seo'), noIndex: true })
const route = useRoute()
const lineId = Number(route.params.lineId)
const id = Number(route.query.preOrderId)
const valid = [lineId, id].every(n => Number.isSafeInteger(n) && n > 0)
const { create } = useTravelPaymentApi()
const { field, period } = useBookingLabels()
const { start, waiting, timedOut } = useOrderPolling()
const { data: result, pending, error, refresh } = await useMemberRecord<Booking>('travel/pre-order/get', id, valid)
const data = computed(() => result.value?.record)
const line = computed(() => data.value?.lines?.find(item => Number(item.id) === lineId))
const prepay = computed(() => Number(line.value?.paymentType) === 2)
const amount = computed(() => prepay.value ? line.value?.prepaymentAmount : line.value?.amount)
const payable = computed(() => data.value && Number(data.value.id) === id && line.value && canPayLine(data.value.status, line.value) && Number.isSafeInteger(amount.value) && Number(amount.value) > 0)
const paid = ref(false)
const creating = ref(false)
const failed = ref(false)
const payId = ref<number>()
async function pay() {
	if (!payable.value || creating.value || waiting.value || paid.value)
		return
	creating.value = true
	failed.value = false
	try {
		if (!payId.value)
			payId.value = (await create(lineId))?.payOrderId
		if (!payId.value) {
			failed.value = true
			return
		}
		start(payId.value, result => result.status === 10, () => {
			paid.value = true
		})
	}
	catch {
		failed.value = true
	}
	finally {
		creating.value = false
	}
}
</script>

<template>
	<IwAccount :title="t(paid ? 'iw.member.success' : 'iw.member.payment')" :back="valid ? $path(`/user/preorder/${id}`) : `${$path('/user/my-travel')}?tab=preorder`" :back-label="t(valid ? 'travel.payment.backToPreorderDetail' : 'travel.payment.backToPreorder')">
		<p v-if="!valid" class="iw-panel" role="alert">
			{{ t('travel.payment.missingParam') }}
		</p>
		<IwLoadState v-else :pending="pending" :error="!!error" @retry="refresh()">
			<div v-if="paid" class="iw-panel booking-stack" role="status">
				<p>{{ t('travel.payment.successDesc') }}</p>
				<div>
					<IwButton :to="`${$path('/user/my-travel')}?tab=order`" arrow>
						{{ t('travel.payment.viewMyOrders') }}
					</IwButton>
				</div>
			</div>
			<div v-else-if="line && payable" class="booking-columns">
				<section class="iw-panel booking-stack">
					<p class="iw-label">
						{{ t('travel.preorder.titlePrefix') }} {{ data?.no || `#${id}` }}
					</p>
					<h2 class="iw-title">
						{{ line.destination || field('lt', line.lineType) }}
					</h2>
					<IwFacts
						:items="[
							{ label: t('travel.payment.serviceType'), value: field('lt', line.lineType) },
							{ label: t('travel.escort.serviceDate'), value: period(line.startDate, line.endDate) },
							{ label: t('travel.payment.payMethod'), value: t(prepay ? 'travel.payment.onlinePrepay' : 'travel.payment.onlineFull') },
							{ label: t('travel.payment.prepayRatio'), value: prepay && line.prepaymentRatio != null ? `${line.prepaymentRatio}%` : '' },
							{ label: t('travel.preorder.amount'), value: fmtYuan(line.amount) },
							{ label: t('travel.preorder.remainingAmount'), value: prepay ? fmtYuan(line.remainingAmount) : '' },
						]"
					/>
					<p v-if="prepay" class="booking-meta">
						{{ t('travel.payment.remainingOfflineNotice') }}
					</p>
				</section>
				<aside class="iw-panel booking-stack">
					<p>{{ t('iw.member.paymentHelp') }}</p>
					<div class="booking-total booking-row">
						<span>{{ t('iw.member.amount') }}</span><strong>{{ fmtYuan(amount) }}</strong>
					</div>
					<p v-if="failed || timedOut" role="alert" class="iw-error">
						{{ t(failed ? 'travel.payment.initFailed' : 'travel.payment.timeout') }}
					</p>
					<p v-if="waiting" role="status">
						{{ t('iw.member.waiting') }}
					</p>
					<IwButton :loading="creating || waiting" @click="pay">
						{{ payId ? t('travel.common.retry') : `${t('travel.payment.pay')} ${fmtYuan(amount)}` }}
					</IwButton>
				</aside>
			</div>
			<p v-else role="alert" class="iw-panel">
				{{ t('iw.member.unpayable') }}
			</p>
		</IwLoadState>
	</IwAccount>
</template>
