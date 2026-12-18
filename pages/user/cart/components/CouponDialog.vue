<script setup lang="ts">
import type { Coupon } from '~/types'

defineOptions({ name: 'CartCouponDialog' })
const props = defineProps<{ coupons: Coupon[] }>()
const model = defineModel<number>()
const { t } = useI18n()
const open = ref(false)
const selected = computed(() => props.coupons.find(item => item.id === model.value))
const { data, pending, error, refresh } = await useAPI<{ list: Coupon[] }>('promotion/coupon/page', { immediate: false })
const unavailable = computed(() => data.value?.list?.filter(c => !props.coupons.some(item => item.id === c.id)) || [])
function show() {
	open.value = true
	refresh()
}
</script>

<template>
	<div class="booking-row">
		<div>
			<strong>{{ t('iw.member.coupons') }}</strong>
			<p v-if="model" class="booking-meta">
				{{ selected?.name || t('iw.shop.applied') }}
			</p>
		</div>
		<IwButton v-if="model" variant="link" @click="model = undefined">
			{{ t('iw.shop.remove') }}
		</IwButton>
		<IwButton v-else variant="link" @click="show">
			{{ t('iw.shop.redeem') }}
		</IwButton>
		<IwDialog v-model="open" :title="t('iw.shop.redeem')">
			<div class="booking-stack">
				<IwCoupon v-for="item in coupons" :key="item.id" :coupon="item">
					<IwButton variant="outline" @click="model = item.id;open = false">
						{{ t('iw.shop.use') }}
					</IwButton>
				</IwCoupon>
				<p v-if="!coupons.length">
					{{ t('iw.shop.noCoupons') }}
				</p>
				<IwLoadState :pending="pending" :error="!!error" @retry="refresh()">
					<h3 v-if="unavailable.length">
						{{ t('iw.shop.notEligible') }}
					</h3>
					<IwCoupon v-for="item in unavailable" :key="item.id" :coupon="item" />
				</IwLoadState>
			</div>
		</IwDialog>
	</div>
</template>
