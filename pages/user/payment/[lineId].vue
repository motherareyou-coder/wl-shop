<script setup lang="ts">
import type { PayOrderSubmit } from '~/types'
import type { Booking, PaymentCreateResp } from '~/types/travel'
import { bookingAmount, isUsdBooking, STORE_CURRENCY } from '~/utils/money'

defineOptions({ name: 'TravelPayment' })
definePageMeta({ layout: 'travel', title: 'Payment', key: route => route.fullPath.split('#')[0] })
const { t } = useI18n()
const { $api } = useNuxtApp()
useSEO({ title: t('travel.payment.seo'), noIndex: true })
const route = useRoute()
const lineId = Number(route.params.lineId)
const id = Number(route.query.preOrderId)
const valid = [lineId, id].every(n => Number.isSafeInteger(n) && n > 0)
const { create, paymentStatus } = useTravelPaymentApi()
const { field, period } = useBookingLabels()
const { data: result, pending, error, refresh } = await useMemberRecord<Booking>('travel/pre-order/get', id, valid)
const data = computed(() => result.value?.record)
const line = computed(() => data.value?.lines?.find(item => Number(item.id) === lineId))
const prepay = computed(() => Number(line.value?.paymentType) === 2)
const amount = computed(() => prepay.value ? line.value?.prepaymentAmount : line.value?.amount)
const payable = computed(() => data.value && isUsdBooking(data.value) && Number(data.value.id) === id && line.value && canPayLine(data.value.status, line.value) && Number.isSafeInteger(amount.value) && Number(amount.value) > 0)
const paid = ref(false)
const creating = ref(false)
const loadingMethods = ref(true)
const failed = ref(false)
const waiting = ref(false)
const timedOut = ref(false)
const paymentLink = ref('')
const channel = ref('')
const appId = ref<number>()
const channels = ref<{ key: string, label: string }[]>([])
const refunded = ref(false)
const closed = ref(false)
const closing = ref(false)
const methodsFailed = ref(false)
const availableMethods: Record<string, string> = { paypal: 'PayPal', cryptocurrencies: 'USDT' }
if (import.meta.dev)
	availableMethods.mock = t('iw.shop.mock')

let timer: ReturnType<typeof setTimeout> | undefined
let disposed = false
function stop() {
	clearTimeout(timer)
	waiting.value = false
}
onBeforeUnmount(() => {
	disposed = true
	stop()
})

function applyStatus(state: PaymentCreateResp) {
	if (state.currency !== STORE_CURRENCY || state.payPrice !== amount.value || !state.payOrderId || !state.appId)
		throw new Error('Unexpected payment reference')
	paid.value = state.status === 10
	refunded.value = state.status === 20
	closed.value = state.status === 30
	closing.value = state.status === 0 && !!state.expireTime && state.expireTime <= Date.now()
	if (closing.value)
		paymentLink.value = ''
	if (state.status !== 0) {
		stop()
		paymentLink.value = ''
	}
}

async function check(count = 0) {
	if (disposed)
		return
	waiting.value = true
	if (!count) {
		timedOut.value = false
		failed.value = false
	}
	try {
		const state = await paymentStatus(lineId)
		if (!state || disposed) {
			stop()
			return
		}
		applyStatus(state)
		if (state.status !== 0)
			return
		if (count >= 30) {
			timedOut.value = true
			stop()
			return
		}
		timer = setTimeout(() => check(count + 1), 3000)
	}
	catch {
		stop()
		failed.value = true
	}
}

async function loadMethods() {
	if (!valid || !isUsdBooking(data.value) || !line.value || ![2, 3].includes(Number(line.value.paymentType)))
		return
	methodsFailed.value = false
	loadingMethods.value = true
	try {
		const previous = await paymentStatus(lineId)
		if (previous)
			applyStatus(previous)
		if (paid.value || refunded.value || !payable.value)
			return
		appId.value = await $api<number>('travel/payment/app-id')
		if (!appId.value)
			throw new Error('Missing payment application')
		const codes = await $api<string[]>('pay/channel/get-enable-code-list', { params: { appId: appId.value } })
		if (codes?.includes('wallet')) {
			const wallet = await $api<{ currency?: string }>('pay/wallet/get').catch(() => null)
			if (wallet?.currency === STORE_CURRENCY)
				availableMethods.wallet = t('iw.member.wallet')
		}
		channels.value = (codes || []).filter(code => Object.hasOwn(availableMethods, code)).map(key => ({ key, label: availableMethods[key] }))
		channel.value = channels.value[0]?.key || ''
	}
	catch {
		methodsFailed.value = true
	}
	finally {
		loadingMethods.value = false
	}
}
onMounted(loadMethods)

async function pay() {
	if (!payable.value || closing.value || creating.value || waiting.value || paid.value || refunded.value || loadingMethods.value
		|| methodsFailed.value || !channels.value.some(item => item.key === channel.value)) {
		return
	}
	creating.value = true
	failed.value = false
	timedOut.value = false
	paymentLink.value = ''
	try {
		// 只在顾客点击付款时建单，金额和支付应用必须和当前地陪服务一致。
		const order = await create(lineId)
		applyStatus(order)
		if (order.status !== 0 || closing.value)
			return
		if (order.appId !== appId.value)
			throw new Error('Payment application changed')
		const response = await $api<PayOrderSubmit>('pay/order/submit', {
			method: 'post',
			body: {
				id: order.payOrderId,
				channelCode: channel.value,
				channelExtras: {},
				returnUrl: `${window.location.origin + route.path}?preOrderId=${id}`,
			},
		})
		if (['url', 'iframe'].includes(response.displayMode)) {
			const url = new URL(response.displayContent)
			if (url.protocol !== 'https:')
				throw new Error('Invalid payment destination')
			paymentLink.value = url.href
			window.open(url.href, '_blank', 'noopener,noreferrer')
		}
		else if (response.status !== 10 && response.displayContent) {
			throw new Error('Unsupported payment method')
		}
		await check()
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
		<IwNotice v-if="!valid" kind="restricted" :message="t('travel.payment.missingParam')" />
		<IwLoadState v-else :pending="pending" :error="!!error" @retry="refresh()">
			<div v-if="paid" class="iw-panel booking-stack" role="status">
				<p>{{ t('travel.payment.successDesc') }}</p>
				<div class="booking-actions">
					<IwButton :to="$path(`/user/preorder/${id}`)" arrow>
						{{ t('travel.payment.backToPreorderDetail') }}
					</IwButton>
					<IwButton variant="link" :to="`${$path('/user/my-travel')}?tab=order`">
						{{ t('travel.payment.viewMyOrders') }}
					</IwButton>
				</div>
			</div>
			<IwNotice v-else-if="refunded" :message="t('wink.paymentRefunded')" />
			<IwNotice v-else-if="line && !isUsdBooking(data)" kind="restricted" :message="t('iw.member.legacyQuote')" />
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
							{ label: t('travel.preorder.amount'), value: bookingAmount(line.amount, data?.currency) },
							{ label: t('travel.preorder.remainingAmount'), value: prepay ? bookingAmount(line.remainingAmount, data?.currency) : '' },
						]"
					/>
					<p v-if="prepay" class="booking-meta">
						{{ t('travel.payment.remainingOfflineNotice') }}
					</p>
				</section>
				<aside class="iw-panel booking-stack">
					<p>{{ t('iw.member.paymentHelp') }}</p>
					<div class="booking-total booking-row">
						<span>{{ t('iw.member.amount') }}</span><strong>{{ bookingAmount(amount, data?.currency) }}</strong>
					</div>
					<p v-if="failed || timedOut" role="alert" class="iw-error">
						{{ t(failed ? 'travel.payment.initFailed' : 'travel.payment.timeout') }}
					</p>
					<p v-if="waiting" role="status">
						{{ t('iw.member.waiting') }}
					</p>
					<IwNotice v-if="methodsFailed" kind="error" :message="t('travel.payment.initFailed')" @retry="loadMethods" />
					<template v-else-if="!loadingMethods">
						<IwChoices v-if="channels.length" v-model="channel" :items="channels" :label="t('iw.shop.payment')" />
						<p v-else>
							{{ t('iw.shop.noPayment') }}
						</p>
						<p v-if="closing" role="status">
							{{ t('wink.paymentClosing') }}
						</p>
						<p v-if="closed" role="status">
							{{ t('wink.paymentClosed') }}
						</p>
						<a v-if="paymentLink" :href="paymentLink" target="_blank" rel="noopener noreferrer" class="iw-link">
							{{ t('wink.goPay') }} <IwIcon name="out" />
						</a>
						<IwButton v-if="channels.length && !closing" :loading="creating || waiting" @click="pay">
							{{ t('travel.payment.pay') }} {{ bookingAmount(amount, data?.currency) }}
						</IwButton>
						<IwButton v-if="!creating && !waiting" variant="link" @click="check()">
							{{ t('wink.checkPayment') }}
						</IwButton>
					</template>
				</aside>
			</div>
			<IwNotice v-else kind="restricted" :message="t('iw.member.unpayable')" />
		</IwLoadState>
	</IwAccount>
</template>
