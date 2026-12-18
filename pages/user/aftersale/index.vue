<script setup lang="ts">
import type { AfterSale } from '~/types'

defineOptions({ name: 'AftersaleListCache' })
definePageMeta({ layout: 'travel', title: 'AftersaleListCache', name: 'AftersaleListCache' })
const { t } = useI18n()
useSEO({ title: t('iw.shop.returns'), noIndex: true })
const { page, show } = useShopPage()
const { data, pending, error, refresh } = await useShopRecords<AfterSale>('trade/after-sale/page', () => ({ pageNo: page.value, pageSize: 10, needLogin: true }))
</script>

<template>
	<IwAccount :title="t('iw.shop.returns')" :back="$path('/user')">
		<template #actions>
			<IwButton :to="$path('/user/orderlist')" variant="outline" arrow>
				{{ t('iw.member.shop') }}
			</IwButton>
		</template>
		<div class="booking-stack">
			<IwRecords :pending="pending" :error="!!error" :data="data" :page="page" :empty="t('iw.shop.emptyReturns')" :action="t('iw.member.shop')" :to="$path('/user/orderlist')" @retry="refresh()" @change="show">
				<IwReturnItem v-for="item in data?.list" :key="item.id" :item="item" @changed="refresh()" />
			</IwRecords>
		</div>
	</IwAccount>
</template>
