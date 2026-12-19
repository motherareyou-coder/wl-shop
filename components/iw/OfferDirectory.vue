<script setup lang="ts">
import type { BargainActivity, CombinationActivity, SeckillActivity, SeckillConfig } from '~/types'

defineOptions({ name: 'IwOfferDirectory' })
const props = defineProps<{ kind: 'seckill' | 'combination' | 'bargain' }>()
const { t } = useI18n()
const { page, show } = useShopPage()
const route = useRoute()
const { domain, shortDomain } = useRuntimeConfig().public
const { gtag } = useGtag()
const key = props.kind
gtag('event', 'screen_view', { app_name: shortDomain, screen_name: key === 'bargain' ? 'bargin-list' : `${key}-list` })
const title = t(`offers.${key}`)
useSEO({ routeKey: key, title, description: t(`offers.${key}Lead`), noIndex: true, breadcrumbs: [
	{ name: t('home'), url: `${domain}/en` },
	{ name: title, url: domain + route.path },
] })
const flash = key === 'seckill'
const { now, active } = useOfferClock()
const { data: times, error: timeError, pending: timePending, refresh: reload } = await useAsyncData('flash-windows', async () => {
	if (!flash)
		return { windows: [] as SeckillConfig[], live: 0 }
	const [list, current] = await Promise.all([
		$api<SeckillConfig[]>('promotion/seckill-config/list'),
		$api<{ config?: SeckillConfig }>('promotion/seckill-activity/get-now').catch(() => null),
	])
	return { windows: list || [], live: current?.config?.id || 0 }
}, { immediate: flash })
const windows = computed(() => times.value?.windows || [])
const selected = computed(() => windows.value.find(w => String(w.id) === route.query.slot) || windows.value.find(w => w.id === times.value?.live) || windows.value[0])
const today = computed(() => new Date(now.value + 8 * 3600000).toISOString().slice(0, 10))
const options = computed(() => windows.value.map((slot) => {
	const start = `${today.value}T${slot.startTime}`
	const end = `${today.value}T${slot.endTime}`
	const status = active(start, end) ? 'now' : now.value < offerTime(start) ? 'later' : 'ended'
	return { key: String(slot.id), label: `${slot.startTime.slice(0, 5)} – ${slot.endTime.slice(0, 5)} · ${t(`offers.${status}`)}` }
}))
type Deal = (SeckillActivity | CombinationActivity | BargainActivity)
const query = computed(() => ({ configId: flash ? selected.value?.id : undefined, pageNo: page.value, pageSize: 12 }))
const { data, pending, error, refresh } = await useAsyncData(`offers-${key}`, async () => {
	if (flash && !query.value.configId)
		return { list: [], total: 0 }
	return await $api<{ list: Deal[], total: number }>(`promotion/${key}-activity/page`, { params: query.value }) || { list: [], total: 0 }
}, { watch: [query] })
function price(item: Deal) {
	return key === 'seckill' ? item.seckillPrice : key === 'bargain' ? item.bargainMinPrice : item.combinationPrice
}
</script>

<template>
	<IwAccount :title="title" :description="t(`offers.${key}Lead`)" :back="$path('/product-list')" :back-label="t('iw.shop.shop')">
		<div class="booking-stack">
			<IwLoadState v-if="flash" :pending="timePending" :error="!!timeError" @retry="reload()">
				<IwChoices v-if="options.length" :items="options" :model-value="String(selected?.id)" :label="t('offers.slots')" @update:model-value="show(1, { slot: $event })" />
			</IwLoadState>
			<IwRecords v-if="!flash || (!timeError && !timePending)" :pending="pending" :error="!!error" :data="data" :page="page" :size="12" :empty="t('offers.none')" :action="t('iw.shop.browse')" :to="$path('/product-list')" @retry="refresh()" @change="show">
				<div class="iw-grid-cards">
					<IwCard v-for="row in data?.list" :key="row.id" :to="`${$path(`/product/${row.spuId}`)}?${key}ActivityId=${row.id}`" :title="row.name" heading="h2" :action="t('offers.view')">
						<template #media>
							<img v-if="row.picUrl" :src="row.picUrl" :alt="row.name" width="600" height="400" loading="lazy">
							<span v-if="row.stock === 0" class="booking-status">{{ t('iw.shop.unavailable') }}</span>
						</template>
						<p v-if="key === 'combination'" class="booking-meta">
							{{ t('offers.members', { n: row.userSize }) }}
						</p>
						<p v-if="key === 'bargain'" class="booking-meta">
							{{ $dayjs(row.startTime).utcOffset(8).format('D MMM YYYY') }} – {{ $dayjs(row.endTime).utcOffset(8).format('D MMM YYYY') }}
						</p>
						<p v-if="flash && row.totalStock" class="booking-meta">
							{{ t('offers.left', { stock: row.stock, total: row.totalStock }) }}
						</p>
						<div v-if="price(row) != null" class="price">
							<span v-if="key === 'bargain'">{{ t('offers.min') }}</span>
							<strong><ProductPrice :data="price(row)" plain /></strong>
							<del v-if="row.marketPrice > price(row)"><ProductPrice :data="row.marketPrice" plain /></del>
						</div>
					</IwCard>
				</div>
			</IwRecords>
		</div>
	</IwAccount>
</template>

<style scoped>
.price { margin-top:12px; display:flex; flex-wrap:wrap; gap:10px; align-items:baseline; }
.price strong { color:var(--iw-brand); font-size:var(--iw-lead); }
.price del { color:var(--iw-muted); }
.booking-status { position:absolute; left:12px; top:12px; }
@media (min-width:1025px) {
	.iw-grid-cards:has(> :nth-child(3):last-child) { --iw-cols-cards:3; }
}
</style>
