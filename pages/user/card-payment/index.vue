<script setup lang="ts">
import type { OrderDetail } from '~/types'
import { STORE_CURRENCY } from '~/utils/money'

defineOptions({ name: 'CardPayment' })
definePageMeta({ layout: 'travel', title: 'Payment' })
const { t } = useI18n()
useSEO({ title: t('iw.member.payment'), noIndex: true })
const id = Number(useRoute().query.orderId)
const valid = Number.isSafeInteger(id) && id > 0
const { data, pending, error, refresh } = await useMemberRecord<OrderDetail>('trade/order/get-detail', id, valid)
const order = computed(() => data.value?.record)
</script>

<template>
	<IwAccount :title="t('iw.member.payment')" :back="$path('/user/orderlist')" :back-label="t('iw.member.shop')">
		<IwLoadState :pending="valid && pending" :error="!!error" :missing="!order" @retry="refresh()">
			<div v-if="order" class="iw-panel booking-stack">
				<h2 class="iw-title">
					{{ order.no }}
				</h2>
				<IwShopItem v-for="item in order.items" :key="item.id" :item="item" :currency="order.currency" />
				<div class="booking-row booking-total">
					{{ t('iw.member.total') }} <strong><ProductPrice :currency="order.currency ?? null" :data="order.payPrice" plain /></strong>
				</div>
				<p v-if="order.status === 0 && order.currency === STORE_CURRENCY">
					{{ t('iw.shop.cardInfo') }}
				</p>
				<div class="booking-actions">
					<IwButton v-if="order.status === 0 && order.currency === STORE_CURRENCY" :to="`${$path('/user/checkout')}?orderId=${order.id}`" arrow>
						{{ t('iw.member.checkout') }}
					</IwButton>
					<IwButton variant="link" :to="$path(`/user/orderview/${order.id}`)">
						{{ t('iw.shop.checkOrder') }}
					</IwButton>
				</div>
			</div>
		</IwLoadState>
	</IwAccount>
</template>
