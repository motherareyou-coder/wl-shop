<script setup lang="ts">
import type { Product } from '~/types'

defineOptions({ name: 'ShopProductItem' })
defineProps<{ data: Product }>()
</script>

<template>
	<IwProductCard :id="data.id" :name="data.name" :photo="data.picUrl" :price="data.price" :market-price="data.marketPrice" :stock="data.stock" catalogue />
</template>
