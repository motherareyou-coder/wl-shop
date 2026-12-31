<script setup lang="ts">
import type { OrderItem } from '~/types'

defineOptions({ name: 'IwShopItem' })
defineProps<{ item: OrderItem, currency?: string | null }>()
</script>

<template>
	<div class="shop-item">
		<NuxtLink :to="$path(`/product/${item.spuId}`)" class="product">
			<img v-if="item.picUrl" :src="item.picUrl" alt="" loading="lazy" width="88" height="88">
			<div>
				<strong>{{ item.spuName }}</strong>
				<p class="booking-meta">
					{{ item.properties?.map(p => p.valueName).join(' · ') }}
				</p>
				<p class="booking-meta">
					{{ $t('iw.member.quantity', { n: item.count }) }}
				</p>
			</div>
		</NuxtLink>
		<div>
			<ProductPrice :data="item.payPrice ?? item.price" :currency="currency ?? null" plain />
			<slot></slot>
		</div>
	</div>
</template>

<style scoped>
.shop-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 18px; border-top: 1px solid var(--iw-border); }
.shop-item > div { display: grid; justify-items: end; flex-shrink: 0; max-width: 38%; }
.product { color: inherit; display: flex; align-items: center; gap: 16px; min-width: 0; }
.product:hover { color: var(--iw-brand); }
.product img { width: 88px; height: 88px; flex-shrink: 0; border-radius: var(--iw-r-control); object-fit: contain; background: var(--iw-paper); }
@media (max-width: 720px) {
	.shop-item { display: grid; grid-template-columns: minmax(0,1fr); }
	.shop-item > div { display: flex; align-items: center; gap: 8px 16px; max-width: 100%; flex-wrap: wrap; }
	.product img { width: 64px; height: 64px; }
}
</style>
