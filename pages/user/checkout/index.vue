<script setup lang="ts">
import type { Basket, Offer } from '../cart/utils'
import type { Address, OrderDetail, PayOrderSubmit } from '~/types'
import { STORE_CURRENCY } from '~/utils/money'
import CouponDialog from '../cart/components/CouponDialog.vue'
import { skuParams, useCheckOut } from '../cart/utils'
import AddressList from './components/AddressList.vue'

defineOptions({ name: 'ShopCheckout' })
definePageMeta({ layout: 'travel', title: 'Checkout', key: route => route.fullPath.split('#')[0] })
const { t } = useI18n()
const { shortDomain } = useRuntimeConfig().public
const { gtag } = useGtag()
gtag('event', 'screen_view', { app_name: shortDomain, screen_name: 'check-out' })
useSEO({ title: t('iw.shop.checkout'), noIndex: true })
const route = useRoute()
const path = useLocalePath()
const router = useRouter()
const user = useUserStore()
const orderId = Number(route.query.orderId) || 0
const activity = ['bargainRecordId', 'seckillActivityId', 'combinationActivityId'].find(key => Number(route.query[key]))
const activityId = activity ? Number(route.query[activity]) : 0
const promotion: Record<string, number> | undefined = activity ? { [activity]: activityId } : undefined
if (promotion && activity === 'combinationActivityId' && Number(route.query.combinationHeadId))
	promotion.combinationHeadId = Number(route.query.combinationHeadId)
const { data: source, pending, error, refresh } = await useAsyncData(`checkout-source-${orderId}-${activity}-${activityId}`, async () => {
	if (orderId) {
		const order = await $api<OrderDetail>('trade/order/get-detail', { params: { id: orderId } })
		return { order, items: [] as Offer[] }
	}
	const basket = activity ? null : await $api<Basket>('trade/cart/list')
	return { order: null, items: basket?.validList?.filter(item => item.selected) || [] }
})
const order = computed(() => source.value?.order)
const offer = shallowRef<Offer>()
const loadingOffer = ref(!!activity)
onMounted(() => {
	if (order.value && order.value.status !== 0) {
		router.replace(path(`/user/review/${orderId}`))
		return
	}
	if (activity) {
		try {
			const value = JSON.parse(localStorage.getItem(`${activity}-${activityId}`) || 'null')
			if ((value?.sku?.id || value?.skuId) && value?.count > 0)
				offer.value = value
		}
		catch {
			offer.value = undefined
		}
		loadingOffer.value = false
	}
})
const lines = computed<Offer[]>(() => activity ? (offer.value ? [offer.value] : []) : source.value?.items || [])
const address = ref<Address>()
const note = ref('')
const points = ref(!promotion && !orderId)
const coupon = ref(!promotion && !orderId ? Number(route.query.couponId) || undefined : undefined)
const { data, pending: calculating, error: quoteError, refresh: recalculate } = await useCheckOut('checkout', lines, coupon, { address, points, promotion })
const quote = computed(() => data.value?.quote)
const price = computed(() => order.value || quote.value?.price)
const appId = computed(() => order.value?.appId || quote.value?.appId || 1)
const { data: codes, pending: loadingMethods, error: methodError, refresh: reloadMethods } = await useAPI<string[]>('pay/channel/get-enable-code-list', { params: computed(() => ({ appId: appId.value })) })
const names: Record<string, string> = { paypal: 'PayPal', cryptocurrencies: 'USDT' }
if (codes.value?.includes('wallet')) {
	const wallet = await $api<{ currency?: string }>('pay/wallet/get').catch(() => null)
	if (wallet?.currency === STORE_CURRENCY)
		names.wallet = t('iw.member.wallet')
}
if (import.meta.dev)
	names.mock = t('iw.shop.mock')
const channels = computed(() => (codes.value || []).filter(code => Object.hasOwn(names, code)).map(key => ({ key, label: names[key] })))
const channel = ref('')
watch(channels, (rows) => {
	if (!rows.some(row => row.key === channel.value))
		channel.value = rows[0]?.key || ''
}, { immediate: true })
const busy = ref(false)
const failed = ref(false)
const created = ref<number>()
const paymentLink = ref('')
const canSubmit = computed(() => !busy.value && !created.value && !loadingMethods.value && !methodError.value && !!channel.value
	&& price.value?.payPrice != null && (orderId
	? order.value?.status === 0 && order.value.currency === STORE_CURRENCY && !!order.value.payOrderId
	: !calculating.value && !quoteError.value && !!address.value && !!lines.value.length))
async function submit() {
	if (!canSubmit.value)
		return
	busy.value = true
	failed.value = false
	try {
		const record = order.value || await $api<{ id: number, payOrderId: number, currency?: string | null }>('trade/order/create', {
			method: 'post',
			body: {
				items: skuParams(lines.value, !!promotion),
				deliveryType: 1,
				addressId: address.value?.id,
				receiverName: address.value?.name,
				receiverMobile: address.value?.mobile,
				pointStatus: points.value,
				remark: note.value.trim(),
				couponId: coupon.value,
				...promotion,
			},
		})
		if (!record?.id)
			throw new Error('Missing order ID')
		created.value = record.id
		if (!record.payOrderId) {
			await router.push(path(`/user/orderview/${record.id}`))
			return
		}
		if (record.currency !== STORE_CURRENCY)
			throw new Error('Unexpected order currency')
		const result = await $api<PayOrderSubmit>('pay/order/submit', {
			method: 'post',
			body: { id: record.payOrderId, channelCode: channel.value, channelExtras: {} },
		})
		if (['url', 'iframe'].includes(result?.displayMode)) {
			const url = new URL(result.displayContent)
			if (url.protocol !== 'https:')
				throw new Error('Invalid payment link')
			paymentLink.value = url.href
			const popup = window.open(url.href, '_blank', 'width=800,height=650')
			if (!popup)
				return
			popup.opener = null
		}
		await router.push(`${path(`/user/review/${record.id}`)}?payOrderId=${record.payOrderId}`)
	}
	catch {
		failed.value = true
	}
	finally {
		busy.value = false
	}
}
</script>

<template>
	<IwAccount :title="t('iw.shop.checkout')" :back="orderId ? $path(`/user/orderview/${orderId}`) : $path('/user/cart')" :back-label="t(orderId ? 'iw.shop.orderLink' : 'iw.shop.backCart')">
		<template #actions>
			<IwShopSupport />
		</template>
		<IwLoadState :pending="pending || loadingOffer" :error="!!error" :missing="!!orderId && !order" @retry="refresh()">
			<IwEmptyList v-if="!orderId && !lines.length" :title="t('iw.shop.emptyCart')" :action="t('iw.shop.backCart')" :to="$path('/user/cart')" />
			<div v-else-if="created && !busy" class="iw-panel booking-stack" role="status">
				<p>{{ t(failed ? 'iw.shop.payFailed' : 'iw.shop.placed') }}</p>
				<div class="booking-actions">
					<a v-if="paymentLink" :href="paymentLink" target="_blank" rel="noopener noreferrer" class="iw-action">{{ t('iw.shop.opened') }} <IwIcon name="out" /></a>
					<IwButton variant="outline" arrow :to="$path(`/user/orderview/${created}`)">
						{{ t('iw.shop.checkOrder') }}
					</IwButton>
				</div>
			</div>
			<div v-else class="booking-columns">
				<div class="booking-stack">
					<section v-if="order" class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('iw.shop.yourAddress') }}
						</h2>
						<strong>{{ order.receiverName }} {{ order.receiverMobile }}</strong>
						<p>{{ [order.receiverAreaName, order.receiverDetailAddress, order.receiverDetailAddress2, order.receiverHouseNumber].filter(Boolean).join(', ') }}</p>
					</section>
					<AddressList v-else v-model="address" is-checkout />
					<section class="iw-panel booking-stack">
						<div class="booking-row">
							<h2 class="iw-title">
								{{ t('iw.member.items') }}
							</h2>
							<span class="booking-meta">{{ t('iw.shop.delivery') }}</span>
						</div>
						<template v-if="order">
							<IwShopItem v-for="item in order.items" :key="item.id" :item="item" :currency="order.currency" />
							<p v-if="order.userRemark" class="booking-copy">
								{{ order.userRemark }}
							</p>
						</template>
						<template v-else>
							<IwBasketLine v-for="item in lines" :key="item.id || item.skuId" :item="item" :price="item.sku ? data?.prices[item.sku.id] : undefined" />
							<IwInput v-model="note" name="remark" type="textarea" :label="t('iw.shop.orderNote')" />
						</template>
					</section>
				</div>
				<aside class="iw-panel booking-stack">
					<h2 class="iw-title">
						{{ t('iw.shop.summary') }}
					</h2>
					<template v-if="!order && !promotion">
						<CouponDialog v-model="coupon" :coupons="quote?.coupons || []" />
						<label class="iw-choice"><input v-model="points" type="checkbox"> {{ t('iw.shop.usePoints') }} <span class="booking-meta">{{ t('iw.shop.pointsLeft', { n: quote?.totalPoint ?? user.user.point ?? 0 }) }}</span></label>
					</template>
					<p v-if="calculating && !order" role="status">
						{{ t('iw.member.loading') }}
					</p>
					<div v-else-if="quoteError || !price" role="alert">
						<p class="iw-error">
							{{ t('iw.shop.totalsError') }}
						</p>
						<IwButton variant="link" @click="recalculate()">
							{{ t('travel.common.retry') }}
						</IwButton>
					</div>
					<IwShopTotals v-else :price="price" :currency="order ? order.currency ?? null : STORE_CURRENCY" :promotions="quote?.promotions" />
					<h3>{{ t('iw.shop.payment') }}</h3>
					<IwLoadState :pending="loadingMethods" :error="!!methodError" @retry="reloadMethods()">
						<p v-if="order && order.currency !== STORE_CURRENCY" role="status">
							{{ t('iw.shop.currencyReview') }}
						</p>
						<IwChoices v-else-if="channels.length" v-model="channel" :label="t('iw.shop.payment')" :items="channels" />
						<p v-else role="status">
							{{ t('iw.shop.noPayment') }}
						</p>
					</IwLoadState>
					<p v-if="!order && !address" class="booking-meta">
						{{ t('iw.shop.chooseAddress') }}
					</p>
					<p v-if="failed" class="iw-error" role="alert">
						{{ t('iw.member.actionError') }}
					</p>
					<IwButton :disabled="!canSubmit" :loading="busy" arrow @click="submit">
						{{ t(order ? 'iw.shop.pay' : 'iw.shop.submit') }}
					</IwButton>
				</aside>
			</div>
		</IwLoadState>
	</IwAccount>
</template>
