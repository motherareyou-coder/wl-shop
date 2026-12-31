<script setup lang="ts">
import type { Quote, Totals } from '~/pages/user/cart/utils'

defineOptions({ name: 'IwShopTotals' })
const props = defineProps<{ price: Totals, currency?: string | null, promotions?: Quote['promotions'] }>()
const { t } = useI18n()
const items = computed(() => {
	const p = props.price
	const discount = props.promotions?.map(row => ({ label: row.description, amount: row.discountPrice, positive: false })) || []
	return [
		{ label: t('iw.member.subtotal'), amount: p.totalPrice, positive: true },
		...discount.length ? discount : [{ label: t('iw.member.discount'), amount: p.discountPrice }],
		{ label: t('iw.member.vip'), amount: p.vipPrice },
		{ label: t('iw.member.coupons'), amount: p.couponPrice },
		{ label: t('iw.member.pointsDiscount'), amount: p.pointPrice },
		{ label: t('iw.member.deliveryCost'), amount: p.deliveryPrice, positive: true },
	].filter(entry => entry.amount != null && (entry.amount || entry.positive))
})
</script>

<template>
	<div class="booking-stack">
		<div v-for="(entry, index) in items" :key="index" class="booking-row">
			<span class="booking-meta">{{ entry.label }}</span>
			<span><template v-if="!entry.positive">−</template><ProductPrice :currency="currency" :data="entry.amount" plain /></span>
		</div>
		<div class="booking-row booking-total">
			{{ t('iw.member.total') }} <strong><ProductPrice :currency="currency" :data="price.payPrice" plain /></strong>
		</div>
	</div>
</template>
