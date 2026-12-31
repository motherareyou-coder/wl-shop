<script setup lang="ts">
import type { OrderDetail, TradeConfig } from '~/types'

defineOptions({ name: 'IwOrderFeedback' })
const props = defineProps<{ review?: boolean }>()
const { t } = useI18n()
const route = useRoute()
const path = useLocalePath()
const router = useRouter()
const id = Number(props.review ? route.params.id : route.query.item)
const orderId = ref(Number(route.query.orderId) || 0)
const ready = ref(!!orderId.value)
// 兼容旧入口。仅从缓存恢复编号，金额和归属以当前登录账户的接口返回为准。
onMounted(() => {
	if (!orderId.value) {
		try {
			const entry = JSON.parse(localStorage.getItem(props.review ? `orderItem-${id}` : 'after-sale-apply') || 'null')
			orderId.value = Number(props.review ? entry?.orderId : entry?.id) || 0
		}
		catch {
			orderId.value = 0
		}
		ready.value = true
	}
})
const { data, pending, error, refresh } = await useAsyncData(`order-feedback-${id}-${props.review}`, async () => {
	if (!orderId.value)
		return { order: null, config: null }
	const [order, config] = await Promise.all([
		$api<OrderDetail>('trade/order/get-detail', { params: { id: orderId.value } }),
		props.review ? null : $api<TradeConfig>('trade/config/get'),
	])
	return { order, config }
}, { watch: [orderId] })
const order = computed(() => data.value?.order)
const item = computed(() => {
	const row = order.value?.items?.find(entry => entry.id === id)
	if (!order.value || !row)
		return
	if (props.review)
		return order.value.status === 30 && row.commentStatus === false ? row : undefined
	return [10, 20, 30].includes(order.value.status) && row.afterSaleStatus === 0 ? row : undefined
})
const way = ref('10')
const reasons = computed(() => (order.value?.status === 20 ? data.value?.config?.afterSaleReturnReasons : data.value?.config?.afterSaleRefundReasons) || [])
const reason = ref('')
const text = ref('')
const scores = reactive({ descriptionScores: '', benefitScores: '' })
const stars = [1, 2, 3, 4, 5].map(n => ({ key: String(n), label: String(n) }))
const anonymous = ref(true)
const photos = ref<File[]>([])
const busy = ref(false)
const message = ref('')
const valid = computed(() => props.review ? !!(scores.descriptionScores && scores.benefitScores && text.value.trim()) : !!reason.value)
async function submit() {
	if (!valid.value || busy.value || !item.value)
		return
	busy.value = true
	message.value = ''
	const row = item.value
	let uploading = false
	try {
		let urls: string[] = []
		if (photos.value.length) {
			uploading = true
			const form = new FormData()
			photos.value.forEach(file => form.append('file', file))
			const result = await $api<string | string[]>('infra/file/upload', { method: 'post', body: form })
			urls = Array.isArray(result) ? result : [result]
			if (!urls.length || urls.some(url => !url))
				throw new Error('Missing image URL')
			uploading = false
		}
		if (props.review) {
			await $api('trade/order/item/create-comment', { method: 'post', body: {
				orderItemId: row.id,
				anonymous: anonymous.value,
				descriptionScores: Number(scores.descriptionScores),
				benefitScores: Number(scores.benefitScores),
				content: text.value.trim(),
				picUrls: urls,
			} })
			await router.replace(path(`/user/orderview/${orderId.value}`))
		}
		else {
			const request = await $api<number>('trade/after-sale/create', { method: 'post', body: {
				orderItemId: row.id,
				way: Number(way.value),
				refundPrice: row.payPrice,
				applyReason: reason.value,
				applyDescription: text.value.trim(),
				applyPicUrls: urls,
			} })
			await router.replace(path(`/user/aftersaleview/${request}`))
		}
	}
	catch {
		message.value = t(uploading ? 'iw.shop.uploadError' : 'iw.member.actionError')
	}
	finally {
		busy.value = false
	}
}
</script>

<template>
	<IwAccount :title="t(review ? 'iw.member.review' : 'iw.member.apply')" :back="orderId ? path(`/user/orderview/${orderId}`) : path('/user/orderlist')" :back-label="t(orderId ? 'iw.shop.orderLink' : 'iw.member.shop')">
		<IwLoadState :pending="pending || !ready" :error="!!error" @retry="refresh()">
			<div v-if="item" class="booking-columns">
				<form class="iw-panel booking-stack" @submit.prevent="submit">
					<template v-if="review">
						<div v-for="(score, key) in scores" :key="key" class="rating">
							<h2 class="iw-title">
								{{ t(key === 'descriptionScores' ? 'iw.shop.rating' : 'iw.shop.serviceRating') }}
							</h2>
							<IwChoices v-model="scores[key]" :items="stars" :label="t(key === 'descriptionScores' ? 'iw.shop.rating' : 'iw.shop.serviceRating')">
								<template #default="{ item: star }">
									<span :class="{ rated: Number(star.key) <= Number(score) }" aria-hidden="true">★</span> {{ star.label }}
								</template>
							</IwChoices>
						</div>
						<IwInput v-model="text" type="textarea" name="review" required :label="t('iw.shop.review')" :placeholder="t('iw.shop.reviewHint')" />
						<label class="iw-choice"><input v-model="anonymous" type="checkbox">{{ t('iw.shop.hideReviewer') }}</label>
					</template>
					<template v-else>
						<h2 class="iw-title">
							{{ t('iw.shop.method') }}
						</h2>
						<IwChoices v-model="way" :label="t('iw.shop.method')" :items="[{ key: '10', label: t('iw.shop.refundOnly') }, ...(order?.status === 30 ? [{ key: '20', label: t('iw.shop.withReturn') }] : [])]" />
						<label v-if="reasons.length" class="iw-field">{{ t('iw.shop.returnReason') }}
							<select v-model="reason" required class="iw-input" name="reason">
								<option disabled value="">{{ t('iw.shop.choose') }}</option>
								<option v-for="option in reasons" :key="option" :value="option">{{ option }}</option>
							</select>
						</label>
						<IwInput v-else v-model="reason" name="reason" required :label="t('iw.shop.returnReason')" />
						<IwInput v-model="text" name="description" type="textarea" :label="t('iw.shop.notes')" />
					</template>
					<IwShopPhotos v-model="photos" />
					<p v-if="message" role="alert" class="iw-error">
						{{ message }}
					</p>
					<IwButton type="submit" :loading="busy" :disabled="!valid" arrow>
						{{ t(review ? 'iw.shop.publish' : 'iw.shop.request') }}
					</IwButton>
				</form>
				<aside class="iw-panel booking-stack">
					<h2 class="iw-title">
						{{ t('iw.shop.orderReference', { no: order?.no }) }}
					</h2>
					<IwShopItem :item="item" :currency="order?.currency" />
					<div v-if="!review" class="booking-row booking-total">
						{{ t('iw.shop.refund') }} <strong><ProductPrice :data="item.payPrice" :currency="order?.currency ?? null" plain /></strong>
					</div>
				</aside>
			</div>
			<p v-else class="iw-panel">
				{{ t('iw.shop.missingItem') }}
			</p>
		</IwLoadState>
	</IwAccount>
</template>

<style scoped>
.rating h2 { margin-bottom:12px; }
.rating span { color:var(--iw-muted); }
.rating span.rated { color:var(--iw-honey); }
.rating :deep(.iw-choice) { min-width:var(--iw-target); padding-inline:10px; }
</style>
