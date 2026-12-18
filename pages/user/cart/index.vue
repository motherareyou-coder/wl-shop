<script setup lang="ts">
import type { Basket } from './utils'
import CouponDialog from './components/CouponDialog.vue'
import Recommends from './components/Recommends.vue'
import { useCheckOut } from './utils'

defineOptions({ name: 'Cart' })
definePageMeta({ layout: 'travel', needLogin: false, title: 'Cart' })
const { shortDomain } = useRuntimeConfig().public
const { gtag } = useGtag()
gtag('event', 'screen_view', { app_name: shortDomain, screen_name: 'cart' })
const { t } = useI18n()
useSEO({ title: t('iw.shop.basket'), noIndex: true })
const route = useRoute()
const cart = useCartStore()
const user = useUserStore()
const hydrated = ref(false)
const { data, error, pending, refresh } = await useAsyncData('member-basket', async () => user.id ? await $api<Basket>('trade/cart/list') : { validList: [], invalidList: [] })
function sync() {
	if (user.id && data.value) {
		cart.validList = data.value.validList || []
		cart.invalidList = data.value.invalidList || []
	}
}
onMounted(() => {
	sync()
	hydrated.value = true
})
watch(data, sync)
const valid = computed(() => hydrated.value ? cart.validList : data.value?.validList || [])
const invalid = computed(() => hydrated.value ? cart.invalidList : data.value?.invalidList || [])
const selected = computed(() => valid.value.filter(item => item.selected))
const all = computed(() => !!selected.value.length && selected.value.length === valid.value.length)
const coupon = ref<number>()
const { data: totals, pending: calculating, refresh: recalculate, error: quoteError } = await useCheckOut('cart', selected, coupon)
const quote = computed(() => totals.value?.quote)
const busy = ref(false)
const failed = ref(false)
const confirm = ref(false)
const removing = ref<number[]>([])
function ask(ids: number[]) {
	removing.value = ids
	confirm.value = true
}
async function remove() {
	await cart.removeCart(removing.value)
	if (!selected.value.length)
		coupon.value = undefined
}
async function update(action: () => Promise<unknown>) {
	if (busy.value)
		return
	busy.value = true
	failed.value = false
	try {
		await action()
		if (!selected.value.length)
			coupon.value = undefined
	}
	catch {
		failed.value = true
	}
	finally {
		busy.value = false
	}
}
function choose(ids: number[], selected: boolean) {
	update(() => cart.updateSelected({ ids, selected }))
}
</script>

<template>
	<IwAccount :title="t('iw.shop.basket')" :back="$path('/product-list')" :back-label="t('iw.shop.continue')">
		<template #actions>
			<IwShopSupport v-if="user.id" />
			<IwButton v-else variant="outline" :to="`${$path('/login')}?redirect=${encodeURIComponent(route.fullPath)}`">
				{{ t('iw.auth.signIn') }}
			</IwButton>
		</template>
		<IwLoadState :pending="pending || (!user.id && !hydrated)" :error="!!error" @retry="refresh()">
			<div v-if="valid.length || invalid.length" class="booking-columns">
				<section class="iw-panel booking-stack">
					<div v-if="valid.length" class="booking-row">
						<label class="iw-choice"><input type="checkbox" :checked="all" :disabled="busy" @change="choose(valid.map(row => row.id), !all)"> {{ t('iw.shop.selectAll') }}</label>
						<IwButton v-if="selected.length" variant="link" :disabled="busy" @click="ask(selected.map(row => row.id))">
							{{ t('iw.shop.removeAll') }}
						</IwButton>
					</div>
					<p v-if="failed" class="iw-error" role="alert">
						{{ t('iw.member.actionError') }}
					</p>
					<IwBasketLine v-for="item in valid" :key="item.id" :item="item" :price="totals?.prices[item.sku?.id]" editable :busy="busy" @select="choose([item.id], $event)" @quantity="update(() => cart.updateCartCount({ id: item.id, count: $event }))" @remove="ask([item.id])" />
					<IwBasketLine v-for="item in invalid" :key="item.id" :item="item" editable unavailable :busy="busy" @remove="ask([item.id])" />
				</section>
				<aside class="iw-panel booking-stack">
					<div class="booking-row">
						<h2 class="iw-title">
							{{ t('iw.shop.summary') }}
						</h2><span class="booking-meta">{{ t('iw.shop.selected', { n: selected.length }) }}</span>
					</div>
					<CouponDialog v-if="user.id && selected.length" v-model="coupon" :coupons="quote?.coupons || []" />
					<p v-if="calculating" role="status">
						{{ t('iw.member.loading') }}
					</p>
					<div v-else-if="selected.length && (quoteError || !quote?.price)" role="alert">
						<p class="iw-error">
							{{ t('iw.shop.totalsError') }}
						</p>
						<IwButton variant="link" @click="recalculate()">
							{{ t('travel.common.retry') }}
						</IwButton>
					</div>
					<IwShopTotals v-else-if="selected.length && quote?.price" :price="quote.price" :promotions="quote.promotions" />
					<IwButton :disabled="busy || !selected.length || (!!user.id && (calculating || !quote?.price || !!quoteError))" :to="user.id ? $path('/user/checkout') + (coupon ? `?couponId=${coupon}` : '') : `${$path('/login')}?redirect=${encodeURIComponent(route.fullPath)}`" arrow>
						{{ t(user.id ? 'iw.shop.checkout' : 'iw.auth.signIn') }}
					</IwButton>
				</aside>
			</div>
			<IwEmptyList v-else :title="t('iw.shop.emptyCart')" :to="$path('/product-list')" :action="t('iw.shop.browse')" />
		</IwLoadState>
		<IwShopConfirm v-model="confirm" :title="t(removing.length > 1 ? 'iw.shop.removeCart' : 'iw.shop.removeOne')" :label="t('iw.shop.remove')" :action="remove" />
		<Recommends v-if="user.id" class="recent" />
	</IwAccount>
</template>

<style scoped>
.recent { margin-top:var(--iw-padding); }
</style>
