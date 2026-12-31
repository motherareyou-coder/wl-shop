<script setup lang="ts">
import type { CombinationActivityDetail, ProductDetail, SeckillActivity, SKU } from '~/types'
import { STORE_CURRENCY } from '~/utils/money'
import CombinationRecord from './components/CombinationRecord.vue'
import Offers from './components/Offers.vue'
import Review from './components/Review/index.vue'
import { useProperties } from './utils'

defineOptions({ name: 'ShopProduct' })
definePageMeta({ layout: 'travel', title: 'Product Detail', key: route => route.fullPath.split('#')[0] })
const path = useLocalePath()
const { t } = useI18n()
const notify = useSiteFeedback()
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()
const { shortDomain, domain } = useRuntimeConfig().public
const { gtag } = useGtag()
// 商品详情埋点
gtag('event', 'screen_view', {
	app_name: shortDomain,
	screen_name: 'product-detail',
})

const id = parseRouteId(route.params.id)
// 非数字地址（如 /product/utils）会落进这条动态路由：直接 404
if (id === null)
	failDetailPage(null, 'Product not found', 'Failed to load product')
provide('id', id)
const { data: info, error: infoError } = await useAPI<ProductDetail>('product/spu/get-detail', { params: { id } })
// 商品不存在或已下线 → 真实 404（不留空的 200 页面给搜索引擎和用户）；服务端故障 → 5xx 让搜索引擎稍后重试
if (infoError.value || !info.value)
	failDetailPage(infoError.value, 'Product not found', 'Failed to load product')
const combinationActivityId = Number(route.query.combinationActivityId) || 0
const seckillActivityId = Number(route.query.seckillActivityId) || 0
const bargainActivityId = Number(route.query.bargainActivityId) || 0
const promotion = combinationActivityId || seckillActivityId
const isAcActivity = !!(promotion || bargainActivityId)
const { now, active, remaining } = useOfferClock(!!promotion)
const { data: detail, error: offerError, refresh: retryOffer } = await useAsyncData(`shop-offer-${combinationActivityId}-${seckillActivityId}`, async () => {
	const combination = combinationActivityId ? await $api<CombinationActivityDetail>('promotion/combination-activity/get-detail', { params: { id: combinationActivityId } }) : null
	const flash = seckillActivityId ? await $api<SeckillActivity>('promotion/seckill-activity/get-detail', { params: { id: seckillActivityId } }) : null
	return { combination, flash }
}, { immediate: !!promotion })
const combinationActivity = computed(() => detail.value?.combination)
const seckillActivity = computed(() => detail.value?.flash)
const activity = computed(() => combinationActivity.value || seckillActivity.value)
const available = computed(() => active(activity.value?.startTime, activity.value?.endTime))
const isValid = computed(() => activity.value && (!activity.value.spuId || activity.value.spuId === id) && !!activity.value.products?.length)
const variants = computed(() => (info.value?.skus || []).map((sku) => {
	const group = combinationActivity.value?.products?.find(p => p.skuId === sku.id)
	const flash = seckillActivity.value?.products?.find(p => p.skuId === sku.id)
	if (!flash && !group)
		return sku
	return { ...sku, marketPrice: sku.price, price: flash?.seckillPrice ?? group?.combinationPrice ?? sku.price, stock: Math.min(sku.stock, flash?.stock ?? group?.stock ?? sku.stock), seckillPrice: flash?.seckillPrice, combinationPrice: group?.combinationPrice }
}))
const selected = ref<Record<string, number>>({})
watch(variants, (rows) => {
	const first = rows.find(row => row.stock > 0 && (!promotion || activity.value?.products?.some(p => p.skuId === row.id))) || rows[0]
	selected.value = Object.fromEntries((first?.properties || []).map(p => [p.propertyId, p.valueId]))
}, { immediate: true })
const curSku = computed<SKU | undefined>(() => variants.value.find(row => Object.entries(selected.value).every(([key, value]) =>
	row.properties?.some(p => String(p.propertyId) === key && p.valueId === value))))
const skuDisabled = computed(() => !isValid.value || !available.value || !curSku.value?.stock || !activity.value?.products?.some(p => p.skuId === curSku.value?.id))
const failed = ref(false)
const properties = useProperties(info)
const { data: stared } = await useAPI<boolean>(
	'product/favorite/exits',
	{ params: { spuId: id } },
)

const count = ref(1)
watchEffect(() => {
	if (curSku.value) {
		count.value = Math.max(1, Math.min(count.value, curSku.value.stock))
	}
	else {
		count.value = 1
	}
})

const cartStore = useCartStore()
const adding = ref(false)
const saving = ref(false)
async function toggleStar() {
	if (saving.value || !checkUser())
		return
	saving.value = true
	failed.value = false
	try {
		await $api(stared.value ? 'product/favorite/delete' : 'product/favorite/create', { method: stared.value ? 'delete' : 'post', body: { spuId: id } })
		stared.value = !stared.value
	}
	catch {
		failed.value = true
	}
	finally {
		saving.value = false
	}
}
async function goCart() {
	if (adding.value || !info.value || !curSku.value || !count.value || curSku.value.stock < count.value)
		return
	adding.value = true
	failed.value = false
	try {
		await cartStore.addCart(info.value, curSku.value, count.value)
		await router.push(path('/user/cart'))
	}
	catch {
		failed.value = true
	}
	finally {
		adding.value = false
	}
}
const maxCount = computed(() => Math.min(curSku.value?.stock ?? 0, seckillActivity.value?.singleLimitCount ?? combinationActivity.value?.singleLimitCount ?? Infinity))
async function buyOffer(combinationHeadId?: number) {
	if (skuDisabled.value || !count.value || !curSku.value || !info.value || count.value > maxCount.value)
		return
	const key = combinationActivityId ? 'combinationActivityId' : 'seckillActivityId'
	try {
		localStorage.setItem(`${key}-${promotion}`, JSON.stringify({
			spuId: id,
			skuId: curSku.value.id,
			sku: curSku.value,
			count: count.value,
			name: info.value.name,
			categoryId: info.value.categoryId,
			picUrl: info.value.picUrl,
		}))
		await router.push({ path: path('/user/checkout'), query: { [key]: promotion, combinationHeadId } })
	}
	catch {
		failed.value = true
	}
}
function checkUser() {
	if (!userStore.id) {
		notify(t('Please sign in first'))
		router.push(`${path(`/login`)}?redirect=${encodeURIComponent(route.fullPath)}`)
		return false
	}
	return true
}
// SEO 优化 - 使用统一的 useSEO
const price = computed(() => {
	return curSku.value?.seckillPrice ?? curSku.value?.combinationPrice ?? (curSku.value?.vipPrice || curSku.value?.price || info.value?.price)
})
const photos = computed(() => [...new Set([curSku.value?.picUrl, info.value?.picUrl, ...(info.value?.sliderPicUrls || [])].filter((url): url is string => !!url))])
const photo = ref(0)
watch(curSku, () => {
	photo.value = 0
	count.value = 1
})
const html = computed(() => toSafeRichText(info.value?.description))
const productData = computed(() => {
	if (!info.value)
		return null
	return {
		...info.value,
		categoryName: info.value.categoryName || '',
	}
})

useSEO({
	routeKey: 'productDetail',
	product: productData.value || undefined,
	type: 'product',
	get price() { return price.value },
	currency: STORE_CURRENCY,
	get availability() { return curSku.value?.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
	brand: info.value?.brandName,
	image: info.value?.picUrl,
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: info.value?.categoryName || 'Products', url: `${domain}/en/product-list` },
		{ name: info.value?.name || 'Product Detail', url: `${domain}${route.path}` },
	],
})
</script>

<template>
	<IwAccount v-if="info" :title="info.name" :label="info.categoryName || t('iw.shop.shop')" :back="path('/product-list')" :back-label="t('iw.shop.shop')">
		<template #actions>
			<div class="booking-actions">
				<IwButton variant="link" :loading="saving" :aria-pressed="!!stared" @click="toggleStar">
					<IwIcon name="heart" />{{ t(stared ? 'iw.shop.removeFav' : 'iw.shop.saveFav') }}
				</IwButton>
				<IwButton variant="outline" :to="path('/user/cart')" arrow>
					{{ t('iw.shop.viewCart') }}
				</IwButton>
			</div>
		</template>
		<div class="product">
			<section class="booking-stack gallery" :aria-label="info.name">
				<div class="hero-image">
					<img v-if="photos[photo]" :src="photos[photo]" :alt="info.name" width="800" height="600" fetchpriority="high">
					<IwIcon v-else name="case" />
				</div>
				<div v-if="photos.length > 1" class="booking-actions">
					<button v-for="(src, i) in photos" :key="src" type="button" :aria-pressed="i === photo" :aria-label="t('iw.shop.productPhoto', { n: i + 1 })" @click="photo = i">
						<img width="72" height="72" alt="" :src="src" loading="lazy">
					</button>
				</div>
			</section>
			<section class="iw-panel booking-stack options">
				<div v-if="!bargainActivityId" class="booking-row">
					<strong class="iw-heading"><ProductPrice :data="price" plain /></strong>
					<span class="booking-status">{{ t(curSku?.stock ? 'iw.shop.available' : 'iw.shop.unavailable') }}</span>
				</div>
				<p v-if="info.introduction">
					{{ info.introduction }}
				</p>
				<Offers :id="info.id" />
				<IwBargain v-if="bargainActivityId" :id="bargainActivityId" :product="info" />
				<div v-else-if="promotion && (!isValid || offerError)" role="alert">
					<p class="iw-error">
						{{ t('offers.error') }}
					</p>
					<IwButton variant="link" @click="retryOffer()">
						{{ t('iw.retryLoad') }}
					</IwButton>
				</div>
				<template v-else>
					<div v-if="activity" class="booking-stack">
						<div class="booking-row">
							<strong>{{ t(combinationActivity ? 'offers.combination' : 'offers.seckill') }}</strong>
							<span v-if="available" class="booking-status">{{ t('offers.until') }} {{ t('offers.time', remaining(activity.endTime)) }}</span>
							<span v-else-if="now < offerTime(activity.startTime)" class="booking-status">{{ t('offers.before') }} {{ t('offers.time', remaining(activity.startTime)) }}</span>
							<span v-else>{{ t('offers.ended') }}</span>
						</div>
						<p v-if="combinationActivity">
							{{ t('offers.members', { n: combinationActivity.userSize }) }}
						</p>
						<p v-if="activity.singleLimitCount" class="booking-meta">
							{{ t('offers.limit', { n: activity.singleLimitCount }) }}
						</p>
					</div>
					<div v-for="group in properties" :key="group.id" class="variants">
						<h2 class="iw-title">
							{{ group.name }}
						</h2>
						<IwChoices :label="group.name" :items="group.values.map(value => ({ key: String(value.id), label: value.name }))" :model-value="String(selected[group.id])" @update:model-value="selected[group.id] = Number($event)" />
					</div>
					<div class="booking-row">
						{{ t('iw.shop.qty') }} <IwQuantity v-model="count" :max="maxCount" :disabled="!curSku || !maxCount" />
					</div>
				</template>
				<p v-if="failed" class="iw-error" role="alert">
					{{ t('iw.member.actionError') }}
				</p>
				<IwButton v-if="!isAcActivity" :disabled="!curSku?.stock" :loading="adding" @click="goCart">
					{{ t('iw.shop.add') }}
				</IwButton>
				<template v-else>
					<template v-if="!bargainActivityId && isValid">
						<IwButton :disabled="skuDisabled || !maxCount" @click="buyOffer()">
							{{ t(combinationActivity ? 'iw.shop.createGroup' : 'iw.shop.saleBuy') }}
						</IwButton>
						<CombinationRecord v-if="combinationActivityId" :activity-id="combinationActivityId" :disabled="skuDisabled || !maxCount" @join="buyOffer" />
					</template>
					<IwButton variant="link" :to="path(`/product/${id}`)">
						{{ t('iw.shop.normal') }}
					</IwButton>
				</template>
			</section>
		</div>
		<section v-if="html" class="iw-panel booking-stack description">
			<h2 class="iw-title">
				{{ t('iw.shop.detail') }}
			</h2>
			<div class="copy" v-html="html"></div>
		</section>
		<Review />
	</IwAccount>
</template>

<style scoped>
.product { display:grid; grid-template-columns:minmax(0,1.35fr) minmax(340px,1fr); gap:var(--iw-gutter); align-items:start; margin-bottom:var(--iw-padding); }
.hero-image { aspect-ratio:4/3; background:var(--iw-mist); display:grid; place-items:center; border-radius:var(--iw-r-cover); overflow:hidden; }
.hero-image > img { height:100%; min-height:0; width:100%; object-fit:contain; }
.hero-image .ic { color:var(--iw-brand); width:56px; height:56px; }
.gallery button { border-radius:var(--iw-r-control); padding:3px; background:var(--iw-surface); border:2px solid transparent; overflow:hidden; cursor:pointer; }
.gallery button[aria-pressed=true] { border-color:var(--iw-brand); }
button img { height:64px; width:64px; object-fit:cover; border-radius:6px; }
.variants h2 { font-size:var(--iw-body); margin-bottom:8px; }
.description { margin-bottom:var(--iw-padding); }
.copy { max-width:75ch; overflow:auto; }
.copy :deep(img) { max-width:100%; height:auto; }
.copy :deep(p + p) { margin-top:12px; }
@media (max-width:1024px) { .product { grid-template-columns:minmax(0,1fr); } }
</style>
