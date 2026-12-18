<script setup lang="ts">
import type { BargainActivity, BargainHelp, CombinationActivityDetail, ProductDetail, SeckillActivity, SKU } from '~/types'
import ActivityTips from './components/ActivityTips.vue'
import BargainHelpList from './components/BargainHelpList.vue'
import Countdown from './components/Countdown.vue'
import Offers from './components/Offers.vue'
import Review from './components/Review/index.vue'
import { useProperties } from './utils'

defineOptions({ name: 'ShopProduct' })
definePageMeta({ layout: 'travel', title: 'Product Detail', key: route => route.fullPath.split('#')[0] })
const path = useLocalePath()
const { t } = useI18n()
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
provide('info', info)
const curSku = ref<SKU | null>()
provide('curSku', curSku)
const initial = info.value?.skus?.find(row => row.stock > 0) || info.value?.skus?.[0]
const selected = ref<Record<string, number>>(Object.fromEntries((initial?.properties || []).map(p => [p.propertyId, p.valueId])))
const failed = ref(false)

// 开团---start
const combinationActivityId = route.query.combinationActivityId ? Number(route.query.combinationActivityId) : null
const combinationActivity = ref<CombinationActivityDetail | null>(combinationActivityId ? { id: combinationActivityId } as CombinationActivityDetail : null)
if (combinationActivityId) {
	$api<CombinationActivityDetail>('promotion/combination-activity/get-detail', { params: { id: combinationActivityId } }).then((res) => {
		combinationActivity.value = res
	}).catch(() => {
		failed.value = true
	})
}
const skuDisabled = ref(false)
provide('combinationActivity', combinationActivity)
provide('combinationActivityId', combinationActivityId)
provide('skuDisabled', skuDisabled)
watch([info, combinationActivity], () => {
	const ps = combinationActivity.value?.products || []
	if (!ps.length)
		return
	info.value?.skus?.forEach((sku) => {
		const item = ps.find(s => s.skuId === sku.id)
		if (item) {
			sku.marketPrice = sku.price
			sku.price = item.combinationPrice
			sku.combinationPrice = item.combinationPrice
		}
	})
	if (!ps.find(s => s.skuId === curSku.value?.id)) {
		info.value?.skus.find(s => s.id === ps[0].skuId)?.properties.forEach((p) => {
			selected.value[p.propertyId] = p.valueId
		})
	}
}, { immediate: true })
// 开团---end

// 秒杀---start
const seckillActivityId = route.query.seckillActivityId ? Number(route.query.seckillActivityId) : null
const seckillActivity = ref<SeckillActivity | null>(seckillActivityId ? { id: seckillActivityId } as SeckillActivity : null)
provide('seckillActivity', seckillActivity)
if (seckillActivityId) {
	$api<SeckillActivity>('promotion/seckill-activity/get-detail', { params: { id: seckillActivityId } }).then((res) => {
		seckillActivity.value = res
	}).catch(() => {
		failed.value = true
	})
}
watchEffect(() => {
	info.value?.skus?.forEach((sku) => {
		const item = seckillActivity.value?.products?.find(s => s.skuId === sku.id)
		if (item) {
			sku.marketPrice = sku.price
			sku.price = item.seckillPrice
			sku.seckillPrice = item.seckillPrice
			sku.stock = item.stock
		}
	})
})
// 秒杀---end

// 砍价---start
const bargainActivityId = route.query.bargainActivityId ? Number(route.query.bargainActivityId) : null
const bargainRecordId = route.query.bargainRecordId ? Number(route.query.bargainRecordId) : null
const bargainActivity = ref<BargainActivity | null>(bargainActivityId ? { id: bargainActivityId } as BargainActivity : null)
const bargainRecord = ref<BargainActivity | null>()
const bargainHelpList = ref<BargainHelp[]>([])
const hasHelp = computed(() => !!bargainHelpList.value?.find(d => d.userId === userStore.id))
const isCurrentUser = computed(() => bargainRecord.value?.userId === userStore.id)
provide('bargainActivity', bargainActivity)
provide('bargainRecord', bargainRecord)
provide('bargainHelpList', bargainHelpList)
provide('hasHelp', hasHelp)
provide('isCurrentUser', isCurrentUser)
function getBargainRecord() {
	$api<BargainActivity>('promotion/bargain-record/get-detail', { params: { id: bargainRecordId, activityId: bargainActivityId } }).then((res) => {
		bargainRecord.value = res
	}).catch(() => {
		failed.value = true
	})
	$api<BargainHelp[]>('promotion/bargain-help/list', { params: { recordId: bargainRecordId } }).then((res) => {
		bargainHelpList.value = res
	}).catch(() => {
		failed.value = true
	})
}
if (bargainActivityId) {
	$api<BargainActivity>('promotion/bargain-activity/get-detail', { params: { id: bargainActivityId } }).then((res) => {
		bargainActivity.value = res
		curSku.value = info.value?.skus?.find(s => s.id === res.skuId)
	}).catch(() => {
		failed.value = true
	})
	if (bargainRecordId === null) {
		$api<{ list: BargainActivity[] }>('promotion/bargain-record/page', { params: { pageNo: 1, pageSize: 1000, activityId: bargainActivityId } }).then((res) => {
			const d = res?.list.filter(dd => dd.activityId === bargainActivityId)[0]
			if (d) {
				if (d.status === 1 || (d.status === 2 && (!d.orderId || d.payStatus === false))) {
					router.replace({
						path: path(`/product/${id}`),
						query: {
							bargainActivityId,
							bargainRecordId: d.id,
						},
					})
				}
			}
		})
	}
	else {
		getBargainRecord()
	}
}
watchEffect(() => {
	info.value?.skus?.forEach((sku) => {
		const item = bargainActivity.value?.products?.find(s => s.skuId === sku.id)
		if (item) {
			sku.price = item.seckillPrice
			sku.seckillPrice = item.seckillPrice
			sku.stock = item.stock
		}
	})
})
// 砍价---end

const inTimerange = ref(true)
const isAcActivity = computed(() => !!(
	seckillActivity.value
	|| combinationActivity.value
	|| bargainActivity.value
))
provide('inTimerange', inTimerange)
provide('isAcActivity', isAcActivity)

watch(selected, (values) => {
	curSku.value = info.value?.skus?.find(row => Object.entries(values).every(([key, value]) =>
		row.properties?.some(p => String(p.propertyId) === key && p.valueId === value))) || null
}, { deep: true, immediate: true })
watchEffect(() => {
	if (!inTimerange.value) {
		skuDisabled.value = true
	}
	else if (combinationActivity.value) {
		skuDisabled.value = !combinationActivity.value?.products?.find(p => p.skuId === curSku.value?.id)
	}
	else if (seckillActivity.value) {
		skuDisabled.value = !seckillActivity.value?.products?.find(p => p.skuId === curSku.value?.id)
	}
	else {
		skuDisabled.value = false
	}
})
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
function goSeckill() {
	if (!count.value || !curSku.value)
		return
	if (seckillActivity.value) {
		localStorage.setItem(`seckillActivityId-${seckillActivity.value.id}`, JSON.stringify({
			...info.value,
			count: count.value,
			sku: curSku.value,
			skuId: curSku.value.id,
			spuId: id,
		}))
		router.push({
			path: path('/user/checkout'),
			query: { seckillActivityId: seckillActivity.value.id },
		})
	}
}
function goCombination({ combinationHeadId }: { combinationHeadId?: number } = {}) {
	if (!count.value || !curSku.value)
		return
	if (!skuDisabled.value) {
		localStorage.setItem(`combinationActivityId-${combinationActivityId}`, JSON.stringify({
			...info.value,
			count: count.value,
			sku: curSku.value,
			skuId: curSku.value.id,
			spuId: id,
		}))
		router.push({
			path: path('/user/checkout'),
			query: { combinationActivityId, combinationHeadId },
		})
	}
}

function goNoraml() {
	router.push(path(`/product/${id}`))
}
const msg = t('Please sign in first')
function goBargain() {
	// 需要先登陆
	if (!userStore.id) {
		ElMessage.info(msg)
		router.push(`${path(`/login`)}?redirect=${encodeURIComponent(route.fullPath)}`)
		return
	}
	$api<number>('promotion/bargain-record/create', {
		method: 'post',
		body: { activityId: bargainActivityId },
	}).then((bargainRecordId: number) => {
		ElMessage.info(t('参与成功，请邀请好友砍价'))
		router.push({
			path: path(`/product/${id}`),
			query: {
				bargainActivityId,
				bargainRecordId,
			},
		})
	}).catch(() => {
		failed.value = true
	})
}

const { copy } = useClipboard()
function checkUser() {
	if (!userStore.id) {
		ElMessage.info(t('Please sign in first'))
		router.push(`${path(`/login`)}?redirect=${encodeURIComponent(route.fullPath)}`)
		return false
	}
	return true
}
const { currency } = useRuntimeConfig().public
function handleCommand(type: string) {
	switch (type) {
		case 'invite':
			copy(window.location.href)
			ElMessage.info(t('链接已复制'))
			break
		case 'help':
			if (!checkUser())
				return
			if (bargainRecord.value) {
				$api<number>('promotion/bargain-help/create', { method: 'post', body: { recordId: bargainRecordId } }).then((res) => {
					res && ElMessage.info(`${t('恭喜帮砍成功')} ${currency}${res / 100}`)
					bargainRecord.value!.helpCount = (bargainRecord.value!.helpCount || 0) + 1
					getBargainRecord()
				})
			}
			break
		case 'bargain-buy':
			localStorage.setItem(`bargainRecordId-${bargainRecordId}`, JSON.stringify({
				...info.value,
				count: count.value,
				sku: curSku.value,
				skuId: curSku.value?.id,
				spuId: info.value?.id,
			}))
			router.push(path(`/user/checkout?bargainRecordId=${bargainRecordId}&activityId=${bargainActivityId}`))
			break
		case 'bargin-pay':
			bargainRecord.value && router.push(path(`/user/checkout?orderId=${bargainRecord.value.orderId}&payOrderId=${bargainRecord.value.payOrderId}`))
			break
		case 'bargin-order':
			bargainRecord.value?.orderId && router.push(path(`/user/orderview/${bargainRecord.value.orderId}`))
			break
	}
}

// SEO 优化 - 使用统一的 useSEO
const price = computed(() => {
	if (bargainActivity.value)
		return bargainRecord.value?.bargainPrice ?? bargainActivity.value.bargainFirstPrice
	return curSku.value?.seckillPrice ?? curSku.value?.combinationPrice ?? (curSku.value?.vipPrice || curSku.value?.price || info.value?.price)
})
const maxCount = computed(() => Math.min(curSku.value?.stock ?? 0, seckillActivity.value?.singleLimitCount ?? combinationActivity.value?.singleLimitCount ?? Infinity))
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
	price: curSku.value?.price,
	currency,
	availability: curSku.value?.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
	brand: info.value?.brandName,
	image: info.value?.picUrl,
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: info.value?.categoryName || 'Products', url: `${domain}/product-list` },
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
				<div class="booking-row">
					<strong class="iw-heading"><ProductPrice :data="price" plain /></strong>
					<span class="booking-status">{{ t(curSku?.stock ? 'iw.shop.available' : 'iw.shop.unavailable') }}</span>
				</div>
				<p v-if="info.introduction">
					{{ info.introduction }}
				</p>
				<Offers :id="info.id" />
				<template v-if="isAcActivity">
					<Countdown />
					<ActivityTips @click="goCombination($event)" />
				</template>
				<template v-if="!bargainActivity">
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
					<IwButton v-if="seckillActivity" :disabled="skuDisabled || !maxCount" @click="goSeckill">
						{{ t('iw.shop.saleBuy') }}
					</IwButton>
					<IwButton v-if="combinationActivity" :disabled="skuDisabled || !maxCount" @click="goCombination()">
						{{ t('iw.shop.createGroup') }}
					</IwButton>
					<template v-if="bargainActivity">
						<IwButton v-if="!bargainRecord || (!isCurrentUser && hasHelp)" :disabled="skuDisabled" @click="goBargain">
							{{ t('iw.shop.bargain') }}
						</IwButton>
						<IwButton v-else-if="isCurrentUser && bargainRecord.orderId" @click="handleCommand(bargainRecord.payStatus ? 'bargin-order' : 'bargin-pay')">
							{{ t(bargainRecord.payStatus ? 'iw.member.details' : 'iw.shop.pay') }}
						</IwButton>
						<IwButton v-else-if="isCurrentUser && bargainRecord.status === 2" @click="handleCommand('bargain-buy')">
							{{ t('iw.shop.bargainBuy') }}
						</IwButton>
						<IwButton v-else-if="bargainRecord.status === 1" @click="handleCommand(isCurrentUser ? 'invite' : 'help')">
							{{ t(isCurrentUser ? 'iw.shop.invite' : 'iw.shop.help') }}
						</IwButton>
						<BargainHelpList v-if="bargainHelpList.length" />
					</template>
					<IwButton variant="link" @click="goNoraml">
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
