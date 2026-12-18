<script setup lang="ts">
import type { Coupon } from '~/types'

defineOptions({ name: 'MemberCoupons' })
definePageMeta({ layout: 'travel', title: 'MemberCoupons' })
const { t } = useI18n()
useSEO({ title: t('iw.member.coupons'), noIndex: true })
const route = useRoute()
const { page, show } = useShopPage()
const filters = computed(() => ['valid', 'used', 'expired'].map((key, index) => ({ label: t(`iw.shop.${key}`), key: String(index + 1) })))
const status = computed(() => ['1', '2', '3'].includes(String(route.query.type)) ? String(route.query.type) : '1')
const { data, pending, error, refresh } = await useShopRecords<Coupon>('promotion/coupon/page', () => ({ status: Number(status.value), pageNo: page.value, pageSize: 10 }))
</script>

<template>
	<IwAccount :title="t('iw.member.coupons')" :back="$path('/user')">
		<div class="booking-stack">
			<IwChoices :items="filters" :model-value="status" :label="t('iw.member.coupons')" tabs @update:model-value="show(1, { type: $event })" />
			<IwRecords :pending="pending" :error="!!error" :data="data" :page="page" :empty="t('iw.shop.noCoupons')" @retry="refresh()" @change="show">
				<IwCoupon v-for="item in data?.list" :key="item.id" :coupon="item" class="iw-panel">
					<IwButton v-if="item.status === 1" :to="`${$path('/product-list')}?productScope=${item.productScope}&productScopeValues=${(item.productScopeValues || []).join(',')}`" arrow>
						{{ t('iw.shop.use') }}
					</IwButton>
					<span v-else class="booking-status">{{ t(item.status === 2 ? 'iw.shop.used' : 'iw.shop.expired') }}</span>
				</IwCoupon>
			</IwRecords>
		</div>
	</IwAccount>
</template>
