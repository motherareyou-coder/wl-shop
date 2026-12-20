<script setup lang="ts">
import type { Category, Product } from '~/types'
import ProductItem from './components/ProductItem.vue'

defineOptions({ name: 'ProductListCache' })
definePageMeta({ layout: 'travel', title: 'Travel Shop' })
const route = useRoute()
const { t } = useI18n()
const { page, show } = useShopPage()
const { shortDomain, domain } = useRuntimeConfig().public
const { gtag } = useGtag()
gtag('event', 'screen_view', { app_name: shortDomain, screen_name: 'product-list' })
const scope = computed(() => String(route.query.productScopeValues || '').split(',').map(Number).filter(value => value > 0))
const { data: categories, error: categoryError, refresh: reloadCategories } = await useAPI<Category[]>('product/category/list/top', { params: computed(() => ({ ids: scope.value, num: 5 })), transform: rows => rows || [] })
const choices = computed(() => (categories.value || []).flatMap(group => group.childCategory?.length ? group.childCategory : [group]))
const category = computed(() => String(route.query.categoryId || ''))
const search = ref(String(route.query.query || ''))
watch(() => route.query.query, (value) => {
	search.value = String(value || '')
})
const sorts = ['relevance', 'newest', 'low', 'high', 'popular']
const sort = computed(() => sorts.find(key => key === route.query.sort) || 'relevance')
const params = computed(() => {
	const filter = { categoryId: category.value || undefined, keyword: String(route.query.query || '') || undefined }
	const ordering = sort.value === 'popular'
		? { sortField: 'salesCount', sortAsc: false }
		: ['low', 'high'].includes(sort.value)
				? { sortField: 'price', sortAsc: sort.value === 'low' }
				: sort.value === 'newest' ? { sortAsc: false } : {}
	return { ...filter, ...ordering, ...(scope.value.length ? { ids: scope.value } : { pageNo: page.value, pageSize: 12 }) }
})
const { data: products, pending, error, refresh } = await useAPI<Product[] | { list: Product[], total: number }>(() => scope.value.length ? 'product/spu/list-by-ids' : 'product/spu/page', { params, transform: value => value || [] })
const data = computed(() => {
	if (!Array.isArray(products.value))
		return products.value
	const start = (page.value - 1) * 12
	return { list: products.value.slice(start, start + 12), total: products.value.length }
})
const current = computed(() => choices.value.find(item => String(item.id) === category.value))
useSEO({
	routeKey: 'productList',
	noIndex: !data.value?.total || !!scope.value.length || !!route.query.query || !categories.value?.length,
	categoryData: current.value,
	searchQuery: search.value || undefined,
	breadcrumbs: [{ name: t('home'), url: domain }, { name: current.value?.name || t('iw.shop.shop'), url: domain + route.path }],
})
</script>

<template>
	<IwAccount :title="t('iw.shop.shop')" :back="$path('/')" :back-label="t('home')">
		<template #actions>
			<div class="booking-actions">
				<IwButton variant="link" :to="$path('/user/favorite')">
					<IwIcon name="heart" />{{ t('iw.member.saved') }}
				</IwButton>
				<IwButton :to="$path('/user/cart')" arrow>
					{{ t('iw.shop.viewCart') }}
				</IwButton>
			</div>
		</template>
		<div class="booking-stack">
			<form class="filters" @submit.prevent="show(1, { query: search.trim() || undefined })">
				<div class="search">
					<IwInput v-model="search" type="search" name="query" :label="t('iw.shop.keyword')" />
					<IwButton variant="outline" type="submit">
						{{ t('iw.shop.search') }}
					</IwButton>
				</div>
				<label v-if="choices.length" class="iw-field">{{ t('iw.shop.category') }}
					<select class="iw-input" name="category" @change="show(1, { categoryId: ($event.target as HTMLSelectElement).value || undefined })">
						<option value="" :selected="!category">{{ t('iw.shop.all') }}</option>
						<option v-for="item in choices" :key="item.id" :value="item.id" :selected="category === String(item.id)">{{ item.name }}</option>
					</select>
				</label>
				<label class="iw-field">{{ t('iw.shop.sort') }}
					<select name="sort" class="iw-input" @change="show(1, { sort: ($event.target as HTMLSelectElement).value })">
						<option v-for="item in sorts" :key="item" :value="item" :selected="sort === item">{{ t(`iw.shop.${item}`) }}</option>
					</select>
				</label>
			</form>
			<IwNotice v-if="categoryError" kind="error" :message="t('iw.categoriesUnavailable')" @retry="reloadCategories()" />
			<div v-if="category || route.query.query || scope.length || route.query.sort">
				<IwButton :to="$path('/product-list')" variant="link">
					{{ t('iw.shop.clear') }}
				</IwButton>
			</div>
			<IwRecords :data="data" :page="page" :size="12" :pending="pending" :error="!!error" :empty="t(category || route.query.query ? 'iw.shop.noMatch' : 'iw.shop.emptyShop')" @retry="refresh()" @change="show">
				<IwShopGrid>
					<ProductItem v-for="item in data?.list" :key="item.id" :data="item" />
				</IwShopGrid>
			</IwRecords>
		</div>
	</IwAccount>
</template>

<style scoped>
.filters { display:flex; flex-wrap:wrap; gap:12px var(--iw-gutter); padding:var(--iw-padding); background:var(--iw-mist); border-radius:var(--iw-r-card); align-items:end; }
.search { flex:2 1 400px; display:flex; align-items:end; gap:12px; min-width:0; }
.search .iw-field { flex:1; }
.filters label { flex:1 1 170px; min-width:0; }
@media (max-width:720px) { .search { flex-wrap:wrap; } .search .iw-field { flex-basis:100%; } .search .iw-action { width:100%; } .filters label { flex-basis:120px; } }
</style>
