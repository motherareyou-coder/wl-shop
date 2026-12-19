<script setup lang="ts">
import type { Product } from '~/types'

defineOptions({ name: 'AppTourShopEntry' })

// 首页与商品列表共用货源。产地只在商品资料明确提供时显示。
type ShopPick = Product & { originCity?: string }
const { data } = await useAPI<ShopPick[] | { list: ShopPick[] }>('product/spu/page', {
	key: 'home-shop-picks',
	params: { pageNo: 1, pageSize: 12 },
	timeout: 2500,
	retry: 0,
	transform: (result) => {
		const items = Array.isArray(result) ? result : result?.list
		if (!Array.isArray(items))
			return []
		return items
			.filter(item => item?.id > 0 && item.name && item.picUrl && item.stock > 0 && Number.isFinite(item.price) && item.price >= 0)
			.slice(0, 4)
	},
})
const products = computed(() => Array.isArray(data.value) ? data.value : [])
</script>

<template>
	<section v-if="products.length" id="shop" class="iw-section tour-shop" aria-labelledby="shop-heading">
		<div class="iw-container">
			<header class="tour-shop__head">
				<div>
					<div class="iw-label">
						<IwIcon name="bag" />{{ $t('iw.shop.shop') }}
					</div>
					<h2 id="shop-heading" class="iw-heading">
						{{ $t('iw.shop.featureTitle') }} <em>{{ $t('iw.shop.featurePlace') }}</em>
					</h2>
				</div>
				<IwButton variant="link" :to="$path('/product-list')" arrow>
					{{ $t('iw.shop.explore') }}
				</IwButton>
			</header>
			<IwRail :label="$t('iw.shop.featured')">
				<NuxtLink v-for="item in products" :key="item.id" class="iw-card" :to="$path(`/product/${item.id}`)">
					<div class="iw-photo">
						<img :src="item.picUrl" :alt="item.name" width="640" height="640" loading="lazy" decoding="async">
						<span class="tour-shop__open"><IwIcon name="out" /></span>
					</div>
					<span v-if="item.originCity" class="tour-shop__place">
						<IwIcon name="pin" />{{ item.originCity }}
					</span>
					<div class="tour-shop__line">
						<h3 class="iw-title">
							{{ item.name }}
						</h3>
						<span class="notranslate"><ProductPrice :data="item.price" plain /></span>
					</div>
				</NuxtLink>
			</IwRail>
		</div>
	</section>
</template>

<style lang="scss" scoped>
@import url('./AppTourShopEntry.scss');
</style>
