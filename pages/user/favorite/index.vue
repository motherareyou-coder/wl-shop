<script setup lang="ts">
import type { ProductBrowseHistory } from '~/types'

defineOptions({ name: 'MemberFavourites' })
definePageMeta({ layout: 'travel', title: 'MemberFavourites' })
const { t } = useI18n()
useSEO({ title: t('iw.member.saved'), noIndex: true })
const { page, show } = useShopPage()
const { data, pending, error, refresh } = await useShopRecords<ProductBrowseHistory>('product/favorite/page', () => ({ pageNo: page.value, pageSize: 12 }))
const open = ref(false)
const target = ref<ProductBrowseHistory>()
async function remove() {
	if (target.value) {
		await $api('product/favorite/delete', { method: 'delete', body: { spuId: target.value.spuId } })
		if (page.value > 1 && data.value?.list.length === 1)
			await show(page.value - 1)
		else
			await refresh()
	}
}
</script>

<template>
	<IwAccount :title="t('iw.member.saved')" :back="$path('/user')">
		<template #actions>
			<IwButton variant="outline" arrow :to="$path('/product-list')">
				{{ t('iw.shop.browse') }}
			</IwButton>
		</template>
		<IwRecords :pending="pending" :error="!!error" :data="data" :page="page" :size="12" :empty="t('iw.shop.emptyFav')" :to="$path('/product-list')" :action="t('iw.shop.browse')" @change="show" @retry="refresh()">
			<IwShopGrid>
				<IwProductCard v-for="item in data?.list" :id="item.spuId" :key="item.id" :name="item.spuName" :price="item.price" :photo="item.picUrl" saved @remove="target = item;open = true" />
			</IwShopGrid>
		</IwRecords>
		<IwShopConfirm v-model="open" :title="t('iw.shop.cancelProduct')" :label="t('iw.shop.remove')" :action="remove">
			<p>{{ target?.spuName }}</p>
		</IwShopConfirm>
	</IwAccount>
</template>
