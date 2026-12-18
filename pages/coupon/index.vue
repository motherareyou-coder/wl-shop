<script setup lang="ts">
import type { Coupon } from '~/types'

defineOptions({ name: 'ShopCoupons' })
definePageMeta({ layout: 'travel', title: 'Coupons' })
const { t } = useI18n()
const { domain } = useRuntimeConfig().public
const route = useRoute()
const { page, show } = useShopPage()
const { data, pending, error, refresh } = await useShopRecords<Coupon>('promotion/coupon-template/page', () => ({ pageNo: page.value, pageSize: 10 }))
useSEO({ routeKey: 'coupon', noIndex: !data.value?.total, breadcrumbs: [{ name: t('home'), url: domain }, { name: t('iw.member.coupons'), url: domain + route.path }] })
</script>

<template>
	<IwAccount :title="t('iw.shop.availableCoupons')" :back="$path('/product-list')" :back-label="t('iw.shop.shop')">
		<template #actions>
			<IwButton variant="outline" :to="$path('/user/coupon')" arrow>
				{{ t('iw.member.coupons') }}
			</IwButton>
		</template>
		<div class="booking-stack">
			<IwRecords :data="data" :pending="pending" :error="!!error" :page="page" :empty="t('iw.shop.noCoupons')" @retry="refresh()" @change="show">
				<IwClaimCoupon v-for="item in data?.list" :key="item.id" :item="item" class="iw-panel" @claimed="refresh()" />
			</IwRecords>
		</div>
	</IwAccount>
</template>
