<script setup lang="ts">
import type { Activity, Coupon } from '~/types'

defineOptions({ name: 'ProductOffers' })
const props = defineProps<{ id: number }>()
const { t } = useI18n()
const [activities, coupons] = await Promise.all([
	useAPI<Activity[]>('promotion/activity/list-by-spu-id', { params: { spuId: props.id }, transform: rows => rows || [] }),
	useAPI<Coupon[]>('promotion/coupon-template/list', { params: { spuId: props.id, count: 10, productScope: 2 }, transform: rows => rows || [] }),
])
const keys: Record<number, string> = { 1: 'seckillActivityId', 2: 'bargainActivityId', 3: 'combinationActivityId' }
const open = ref(false)
</script>

<template>
	<div v-if="activities.data.value?.length || coupons.data.value?.length" class="booking-actions">
		<template v-for="row in activities.data.value" :key="row.id">
			<IwButton v-if="keys[row.type]" variant="link" arrow :to="`${$path(`/product/${id}`)}?${keys[row.type]}=${row.id}`">
				{{ row.name }}
			</IwButton>
			<span v-else class="booking-status">{{ row.name }}</span>
		</template>
		<IwButton v-if="coupons.data.value?.length" variant="link" @click="open = true">
			{{ t('iw.shop.availableCoupons') }}
		</IwButton>
		<IwDialog v-model="open" :title="t('iw.shop.availableCoupons')">
			<div class="booking-stack">
				<IwClaimCoupon v-for="coupon in coupons.data.value" :key="coupon.id" :item="coupon" @claimed="coupons.refresh()" />
			</div>
		</IwDialog>
	</div>
</template>
