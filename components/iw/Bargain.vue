<script setup lang="ts">
import type { BargainActivity, BargainHelp, ProductDetail } from '~/types'

defineOptions({ name: 'IwBargain' })
const props = defineProps<{ id: number, product?: ProductDetail }>()
const { t } = useI18n()
const user = useUserStore()
const path = useLocalePath()
const route = useRoute()
const router = useRouter()
const { now, active, remaining } = useOfferClock()
const recordId = Number(route.query.recordId || route.query.bargainRecordId || 0)
const api = useNuxtApp().$api
const { data, error, pending, refresh } = await useAsyncData(`bargain-${props.id}-${recordId}-${props.product?.id || 0}`, async () => {
	const activity = await api<BargainActivity>('promotion/bargain-activity/get-detail', { params: { id: props.id } })
	if (!activity || activity.id !== props.id || (props.product && props.product.id !== activity.spuId))
		return { offer: null }
	const product = props.product || await api<ProductDetail>('product/spu/get-detail', { params: { id: activity.spuId } })
	if (!product)
		return { offer: null }
	let id = recordId
	if (!id && user.accessToken) {
		const page = await api<{ list: BargainActivity[] }>('promotion/bargain-record/page', { params: { activityId: activity.id, pageNo: 1, pageSize: 1000 } })
		id = page?.list?.find(entry => entry.activityId === activity.id && (entry.status === 1 || entry.status === 2))?.id || 0
	}
	const record = id ? await api<BargainActivity>('promotion/bargain-record/get-detail', { params: { id, activityId: activity.id } }) : null
	if (id && (!record || (record.activityId && record.activityId !== activity.id)))
		return { offer: null }
	const people = record ? await api<BargainHelp[]>('promotion/bargain-help/list', { params: { recordId: id } }) : []
	return { offer: { activity, product, people: people || [], record } }
})
const offer = computed(() => data.value?.offer)
const record = computed(() => offer.value?.record)
const mine = computed(() => !!user.id && user.id === record.value?.userId)
const helped = ref(false)
const done = computed(() => helped.value || (!!user.id && offer.value?.people.some(p => p.userId === user.id)))
const sku = computed(() => offer.value?.product.skus?.find(s => s.id === offer.value?.activity.skuId))
const canBuy = computed(() => !!sku.value?.stock && offer.value?.activity.stock !== 0)
const available = computed(() => active(offer.value?.activity.startTime, offer.value?.activity.endTime))
const paid = computed(() => record.value?.payStatus === true || Number(record.value?.payStatus) === 10)
const busy = ref(false)
const failed = ref(false)
const copied = ref(false)
const shareUrl = ref('')
async function act(action: 'start' | 'help' | 'buy' | 'share') {
	if (busy.value || !offer.value)
		return
	if (!user.id)
		return router.push({ path: path('/login'), query: { redirect: route.fullPath } })
	busy.value = true
	failed.value = false
	try {
		if (action === 'start') {
			const newId = await api<number>('promotion/bargain-record/create', { method: 'post', body: { activityId: props.id } })
			if (!newId)
				throw new Error('Missing invitation')
			await router.push({ path: route.path, query: { ...route.query, [props.product ? 'bargainRecordId' : 'recordId']: newId } })
			return
		}
		const current = record.value
		if (!current)
			return
		if (action === 'share') {
			shareUrl.value = new URL(`${path(`/bargin/${props.id}`)}?recordId=${current.id}`, window.location.origin).href
			if (navigator.clipboard) {
				await navigator.clipboard.writeText(shareUrl.value).then(() => {
					copied.value = true
				}).catch(() => {})
			}
		}
		else if (action === 'help' && !mine.value && !done.value) {
			await api('promotion/bargain-help/create', { method: 'post', body: { recordId: current.id } })
			helped.value = true
			await refresh()
		}
		else if (action === 'buy' && mine.value && current.status === 2 && !current.orderId && canBuy.value && sku.value) {
			const item = offer.value.product
			localStorage.setItem(`bargainRecordId-${current.id}`, JSON.stringify({
				spuId: item.id,
				name: item.name,
				picUrl: item.picUrl,
				categoryId: item.categoryId,
				count: 1,
				skuId: sku.value.id,
				sku: { ...sku.value, price: current.bargainPrice ?? sku.value.price },
			}))
			await router.push({ path: path('/user/checkout'), query: { bargainRecordId: current.id, activityId: props.id } })
		}
	}
	catch {
		failed.value = true
	}
	finally {
		busy.value = false
	}
}
</script>

<template>
	<IwLoadState :error="!!error" :pending="pending" :missing="!offer" @retry="refresh()">
		<div v-if="offer" class="booking-stack">
			<NuxtLink v-if="!product" class="details" :to="$path(`/product/${offer.product.id}`)">
				<img v-if="offer.activity.picUrl || offer.product.picUrl" :src="offer.activity.picUrl || offer.product.picUrl" :alt="offer.product.name" width="600" height="420" fetchpriority="high">
				<div>
					<h2 class="iw-heading">
						{{ offer.activity.name }}
					</h2>
					<p>{{ offer.product.name }} · {{ sku?.properties?.map(p => p.valueName).join(' · ') }}</p>
				</div>
			</NuxtLink>
			<div class="booking-stack" :class="{ 'iw-panel': !product }">
				<div class="booking-row">
					<strong class="iw-title"><ProductPrice :data="record?.bargainPrice ?? offer.activity.bargainFirstPrice ?? offer.activity.marketPrice" plain /></strong>
					<span class="booking-status">{{ t('offers.min') }} <ProductPrice :data="offer.activity.bargainMinPrice" plain /></span>
				</div>
				<template v-if="record?.status === 2">
					<p>{{ t('offers.success') }}</p>
					<template v-if="mine">
						<IwButton v-if="record.orderId" :to="paid ? path(`/user/orderview/${record.orderId}`) : `${path('/user/checkout')}?orderId=${record.orderId}`" arrow>
							{{ t(paid ? 'iw.member.details' : 'iw.shop.pay') }}
						</IwButton>
						<IwButton v-else :disabled="!canBuy" :loading="busy" @click="act('buy')">
							{{ t(canBuy ? 'iw.shop.bargainBuy' : 'iw.shop.unavailable') }}
						</IwButton>
					</template>
				</template>
				<p v-else-if="!available">
					{{ now < offerTime(offer.activity.startTime) ? t('offers.later') : t('offers.closed') }}
				</p>
				<template v-else>
					<p class="booking-meta">
						{{ t('offers.until') }} {{ t('offers.time', remaining(offer.activity.endTime)) }}
					</p>
					<p v-if="!canBuy">
						{{ t('iw.shop.unavailable') }}
					</p>
					<IwButton v-else-if="!record || record.status === 3" :loading="busy" @click="act('start')">
						{{ t(record ? 'offers.tryAgain' : 'offers.start') }}
					</IwButton>
					<IwButton v-else-if="mine" :loading="busy" @click="act('share')">
						{{ t('offers.share') }}
					</IwButton>
					<p v-else-if="done" role="status">
						{{ t(helped ? 'offers.helpSuccess' : 'offers.helped') }}
					</p>
					<IwButton v-else :loading="busy" @click="act('help')">
						{{ t('offers.help') }}
					</IwButton>
					<label v-if="shareUrl" class="iw-field">{{ t(copied ? 'offers.copied' : 'offers.share') }}<input class="iw-input" :value="shareUrl" readonly @focus="($event.target as HTMLInputElement).select()"></label>
				</template>
				<p v-if="failed" class="iw-error" role="alert">
					{{ t('iw.member.actionError') }}
				</p>
			</div>
			<section v-if="offer.people.length" class="booking-stack">
				<h2 class="iw-title">
					{{ t('offers.history') }}
				</h2>
				<div v-for="person in offer.people" :key="person.userId" class="booking-row">
					<strong>{{ person.nickname || t('offers.guest') }}</strong>
					<span>{{ $dayjs(person.createTime).format('D MMM YYYY') }}</span>
					<ProductPrice :data="person.reducePrice" plain />
				</div>
			</section>
		</div>
	</IwLoadState>
</template>

<style scoped>
.details { display:flex; align-items:center; flex-wrap:wrap; gap:var(--iw-padding); color:inherit; }
.details div { flex:1 1 290px; }
.details p { margin-top:14px; color:var(--iw-muted); }
.details img { width:clamp(240px,36%,490px); aspect-ratio:1.65; height:auto; border-radius:var(--iw-r-card); object-fit:cover; }
@media(max-width:720px) { .details img { width:100%; } }
</style>
