<script setup lang="ts">
import type { ExpressTrack, OrderDetail, OrderItem } from '~/types'
import { STORE_CURRENCY } from '~/utils/money'
import { getStatusText } from '../orderlist/utils'

defineOptions({ name: 'ShopOrderDetail' })
definePageMeta({ title: 'ORDER DETAILS', layout: 'travel' })
const { t } = useI18n()
const dayjs = useDayjs()
const route = useRoute()
const router = useRouter()
const path = useLocalePath()
const id = Number(route.params.id)
useSEO({ title: `${t('iw.member.shopTitle')} ${id}`, noIndex: true })
const { data: result, pending, error, refresh } = await useMemberRecord<OrderDetail>('trade/order/get-detail', id)
const info = computed(() => result.value?.record)
const { start, timedOut } = useOrderPolling()
onMounted(() => {
	if (route.query.payOrderId && !info.value?.payTime) {
		start(Number(route.query.payOrderId), result => !!result.no, async () => {
			await refresh()
			await router.replace({ query: { ...route.query, payOrderId: undefined } })
		})
	}
})
const costs = computed(() => {
	const order = info.value
	if (!order)
		return []
	return [
		{ label: 'subtotal', price: order.totalPrice },
		{ label: 'discount', price: order.discountPrice, negative: true },
		{ label: 'vip', price: order.vipPrice, negative: true },
		{ label: 'pointsDiscount', price: order.pointPrice, negative: true },
		{ label: 'coupons', price: order.couponPrice, negative: true },
		{ label: 'deliveryCost', price: order.deliveryPrice },
		{ label: 'refund', price: order.refundStatus ? order.refundPrice : 0 },
	].filter(item => item.price || item.label === 'deliveryCost')
})
type Action = 'cancel' | 'delete' | 'receive' | 'track'
const action = ref<Action>('track')
const heading = computed(() => t(`iw.member.${({ cancel: 'confirmOrder', delete: 'confirmDelete', receive: 'confirmReceive', track: 'track' })[action.value]}`))
const dialog = ref(false)
const busy = ref(false)
const message = ref('')
const tracks = ref<ExpressTrack[]>([])
async function ask(next: Action) {
	if (busy.value)
		return
	action.value = next
	dialog.value = true
	message.value = ''
	if (next !== 'track')
		return
	busy.value = true
	tracks.value = []
	try {
		const items = await $api<ExpressTrack[]>('trade/order/get-express-track-list', { params: { id } })
		tracks.value = (items || []).reverse()
	}
	catch {
		message.value = t('iw.member.unable')
	}
	finally {
		busy.value = false
	}
}
async function submit() {
	if (busy.value || action.value === 'track')
		return
	busy.value = true
	message.value = ''
	try {
		await $api(`trade/order/${action.value}`, { method: action.value === 'receive' ? 'put' : 'delete', params: { id } })
		dialog.value = false
		if (action.value === 'delete')
			await router.replace(path('/user/orderlist'))
		else
			await refresh()
	}
	catch {
		message.value = t('iw.member.actionError')
	}
	finally {
		busy.value = false
	}
}
function openItem(item: OrderItem, review: boolean) {
	const target = review ? path(`/user/orderview/review/${item.id}`) : path('/user/aftersale/apply')
	router.push({ path: target, query: { orderId: id, item: review ? undefined : item.id } })
}
</script>

<template>
	<IwAccount :title="info?.no || t('iw.member.shopTitle')" :label="t('iw.member.shopTitle')" :back="$path('/user/orderlist')" :back-label="t('iw.member.shop')" :description="info?.createTime ? dayjs(info.createTime).format('D MMM YYYY') : ''">
		<template #actions>
			<span v-if="info" class="booking-status">{{ t(getStatusText(info)) }}</span>
		</template>
		<IwLoadState :pending="pending" :error="!!error" :missing="!info" @retry="refresh()">
			<div v-if="info" class="booking-columns">
				<div class="booking-stack">
					<section class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('iw.member.items') }}
						</h2>
						<IwShopItem v-for="item in info.items" :key="item.id" :item="item" :currency="info.currency">
							<IwButton v-if="[10, 20].includes(item.afterSaleStatus)" variant="link" :to="$path(`/user/aftersaleview/${item.afterSaleId}`)">
								{{ t('iw.member.returnStatus') }}
							</IwButton>
							<IwButton v-else-if="item.afterSaleStatus === 0 && [10, 20, 30].includes(info.status)" variant="link" @click="openItem(item, false)">
								{{ t('iw.member.apply') }}
							</IwButton>
							<IwButton v-if="item.commentStatus === false && info.status === 30" variant="link" @click="openItem(item, true)">
								{{ t('iw.member.review') }}
							</IwButton>
						</IwShopItem>
					</section>
					<section class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('iw.member.delivery') }}
						</h2>
						<div>
							<strong>{{ info.receiverName }}</strong>
							<p>{{ [info.receiverAreaName, info.receiverDetailAddress, info.receiverDetailAddress2, info.receiverHouseNumber].filter(Boolean).join(' ') }}</p>
							<p>{{ [info.receiverCountryCode, info.receiverMobile].filter(Boolean).join(' ') }}</p>
						</div>
						<div v-if="info.logisticsNo" class="booking-row">
							<p>{{ info.logisticsName }} {{ info.logisticsNo }}</p>
							<IwButton variant="outline" @click="ask('track')">
								{{ t('iw.member.track') }}
							</IwButton>
						</div>
					</section>
				</div>
				<aside class="iw-panel booking-stack">
					<h2 class="iw-title">
						{{ t('travel.common.feeSummary') }}
					</h2>
					<div v-for="entry in costs" :key="entry.label" class="booking-row">
						<span>{{ t(`iw.member.${entry.label}`) }}</span>
						<span><template v-if="entry.negative">−</template><ProductPrice :currency="info.currency ?? null" :data="entry.price" plain /></span>
					</div>
					<div class="booking-total booking-row">
						<span>{{ t('iw.member.total') }}</span><strong><ProductPrice :currency="info.currency ?? null" :data="info.payPrice" plain /></strong>
					</div>
					<p v-if="timedOut" role="alert" class="iw-error">
						{{ t('travel.payment.timeout') }}
					</p>
					<template v-if="info.status === 0">
						<p v-if="info.payExpireTime" class="booking-meta">
							{{ t('iw.member.payBy', { date: dayjs(info.payExpireTime).format('D MMM YYYY HH:mm') }) }}
						</p>
						<p v-if="info.currency !== STORE_CURRENCY" class="booking-meta">
							{{ t('iw.shop.currencyReview') }}
						</p>
						<IwButton v-else :to="`${$path('/user/checkout')}?orderId=${id}`">
							{{ t('iw.member.checkout') }}
						</IwButton>
						<IwButton variant="link" class="booking-danger" @click="ask('cancel')">
							{{ t('iw.member.cancel') }}
						</IwButton>
					</template>
					<IwButton v-if="info.status === 20" @click="ask('receive')">
						{{ t('iw.member.receive') }}
					</IwButton>
					<IwButton v-if="[30, 40].includes(info.status)" variant="link" class="booking-danger" @click="ask('delete')">
						{{ t('iw.member.delete') }}
					</IwButton>
				</aside>
				<IwDialog v-model="dialog" :title="heading">
					<p v-if="message" role="alert" class="iw-error">
						{{ message }}
					</p>
					<template v-if="action === 'track'">
						<p v-if="busy" role="status">
							{{ t('iw.member.loading') }}
						</p>
						<p v-else-if="!tracks.length && !message">
							{{ t('iw.member.emptyTrack') }}
						</p>
						<div v-else class="booking-stack">
							<div v-for="event in tracks" :key="event.time + event.content">
								<p class="booking-meta">
									{{ event.time }}
								</p>
								<p>{{ event.content }}</p>
							</div>
						</div>
					</template>
					<div v-else class="booking-actions">
						<IwButton :loading="busy" @click="submit">
							{{ t(`iw.member.${action}`) }}
						</IwButton>
						<IwButton variant="link" :disabled="busy" @click="dialog = false">
							{{ t('iw.member.close') }}
						</IwButton>
					</div>
				</IwDialog>
			</div>
		</IwLoadState>
	</IwAccount>
</template>
