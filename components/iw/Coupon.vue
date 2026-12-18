<script setup lang="ts">
import type { Coupon } from '~/types'

defineOptions({ name: 'IwCoupon' })
defineProps<{ coupon: Coupon }>()
const dayjs = useDayjs()
</script>

<template>
	<div class="ticket">
		<div class="value">
			<strong v-if="coupon.discountType === 1"><ProductPrice :data="coupon.discountPrice" plain /></strong>
			<strong v-else-if="coupon.discountType === 2">{{ $t('iw.shop.discount', { n: 100 - coupon.discountPercent }) }}</strong>
			<p v-if="coupon.usePrice" class="booking-meta">
				{{ $t('iw.shop.threshold') }} <ProductPrice :data="coupon.usePrice" plain />
			</p>
		</div>
		<div>
			<strong>{{ coupon.name }}</strong>
			<p v-if="coupon.description" class="booking-meta">
				{{ coupon.description }}
			</p>
			<p v-if="coupon.validStartTime && coupon.validEndTime" class="booking-meta">
				{{ dayjs(coupon.validStartTime).format('D MMM YYYY') }} – {{ dayjs(coupon.validEndTime).format('D MMM YYYY') }}
			</p>
		</div>
		<slot></slot>
	</div>
</template>

<style scoped>
.ticket { display: flex; align-items: center; gap: 16px 24px; flex-wrap: wrap; }
.ticket > div { min-width: 0; }
.ticket > div:nth-child(2) { flex: 1 1 180px; }
.value { min-width: 140px; padding-right: 24px; border-right: 1px dashed var(--iw-control-border); }
.value strong { color: var(--iw-brand); font-size: var(--iw-title); }
@media (max-width: 720px) {
	.ticket { display: grid; grid-template-columns: minmax(0, 1fr); }
	.value { border-right: 0; border-bottom: 1px dashed var(--iw-border); padding: 0 0 12px; }
}
</style>
