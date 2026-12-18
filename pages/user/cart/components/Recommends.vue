<script setup lang="ts">
import type { ProductBrowseHistory } from '~/types'

defineOptions({ name: 'CartRecommends' })
const { data } = await useShopRecords<ProductBrowseHistory>('product/browse-history/page', () => ({ pageNo: 1, pageSize: 8 }))
</script>

<template>
	<section v-if="data?.list?.length" class="booking-stack">
		<h2 class="iw-title">
			{{ $t('iw.shop.recent') }}
		</h2>
		<IwShopGrid>
			<IwProductCard v-for="item in data.list" :id="item.spuId" :key="item.id" :name="item.spuName" :price="item.price" :photo="item.picUrl" />
		</IwShopGrid>
	</section>
</template>
