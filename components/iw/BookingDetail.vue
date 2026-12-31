<script setup lang="ts">
import type { Booking, BookingLine } from '~/types/travel'
import { parseItinerary } from '~/types/travel'
import { bookingAmount, isUsdBooking } from '~/utils/money'

defineOptions({ name: 'IwBookingDetail' })
const props = defineProps<{ order?: boolean }>()
const { t } = useI18n()
const { date, status, category, period, field } = useBookingLabels()
const tab = props.order ? 'order' : 'preorder'
const id = Number(useRoute().params.id)
const preorder = usePreOrderApi()
const travel = useTravelOrderApi()
const { data: result, pending, error, refresh } = await useMemberRecord<Booking>(props.order ? 'travel/order/get' : 'travel/pre-order/get', id)
const detail = computed(() => result.value?.record)
const links = computed(() => detail.value?.bookingLinks)
const tripId = computed(() => props.order ? detail.value?.preOrderId : id)
const openQuote = computed(() => !props.order && Number(detail.value?.status) === 1)
const usd = computed(() => isUsdBooking(detail.value))
const canConfirm = computed(() => openQuote.value && usd.value)
const needsReceipt = computed(() => detail.value?.lines?.some(item => Number(item.lineType) === 1 && Number(item.paymentType) === 1))
const { data: config, pending: loadingConfig, error: configError, refresh: reloadConfig } = await useTravelSupportConfig(tripId.value)
const closed = ref<number[]>([])
const protectedService = computed(() => detail.value?.lines?.some(
	item => [2, 3].includes(Number(item.lineType)) && [4, 5, 6, 7, 8].includes(Number(item.lineStatus)),
))
const canCancel = computed(() => {
	const order = detail.value
	if (!order || protectedService.value)
		return false
	if (props.order)
		return [0, 1].includes(Number(order.status)) && !order.lines?.some(item => Number(item.lineStatus) === 3)
	return (order.status === 1 || (order.status === 2 && order.bookingLinks?.independentHost === true))
		&& !order.lines?.some(item => Number(item.lineStatus) === 3 && !closed.value.includes(item.id))
})
const { paymentStatus } = useTravelPaymentApi()
onMounted(async () => {
	if (props.order)
		return
	for (const item of detail.value?.lines || []) {
		if (Number(item.lineStatus) === 3) {
			const state = await paymentStatus(item.id).catch(() => null)
			if (state?.status === 30)
				closed.value.push(item.id)
		}
	}
})
const linked = computed(() => !props.order && Number(detail.value?.status) === 4 && detail.value?.orderId)
const canRequest = computed(() => detail.value && supportsTravelRequest(detail.value, !!props.order))
const supportPath = computed(() => `/user/travel-support/new?${props.order || linked.value ? 'orderId' : 'preOrderId'}=${linked.value || id}`)
const title = computed(() => detail.value ? `${t(`travel.${tab}.titlePrefix`)} ${detail.value.no || detail.value.orderNo || `#${id}`}` : t(`iw.member.${tab}`))
const cancelLabel = computed(() => t(props.order ? 'travel.order.cancelOrder' : 'travel.preorder.cancel'))
const action = ref<'cancel' | 'confirm' | 'report'>('confirm')
const dialog = ref(false)
const busy = ref(false)
const message = ref('')
const remark = ref('')
const proof = ref('')
const proofError = ref('')
const line = ref<BookingLine>()
const heading = computed(() => {
	if (action.value === 'cancel')
		return t(props.order ? 'iw.member.confirmOrder' : 'iw.member.confirmCancel')
	return t(action.value === 'report' ? 'iw.member.balance' : 'travel.preorder.confirm')
})
function ask(next: typeof action.value, item?: BookingLine) {
	if (busy.value)
		return
	action.value = next
	line.value = item
	proofError.value = proof.value = remark.value = message.value = ''
	dialog.value = true
}
async function submit() {
	if (busy.value || !detail.value)
		return
	const link = proof.value.trim()
	if ((action.value === 'confirm' && needsReceipt.value && !link) || (link && !/^https:\/\/[^\s/]+(?:[/?#]|$)/i.test(link))) {
		proofError.value = t('iw.member.receiptError')
		return
	}
	busy.value = true
	message.value = ''
	try {
		if (action.value === 'cancel' && canCancel.value) {
			await (props.order ? travel : preorder).cancel(id)
		}
		else if (action.value === 'confirm' && canConfirm.value) {
			await preorder.confirm({ id, userRemark: remark.value.trim() || undefined, paymentProof: proof.value.trim() || undefined })
		}
		else if (action.value === 'report' && line.value) {
			await travel.confirmRemaining(line.value.id, proof.value.trim() || undefined)
		}
		else {
			return
		}
		dialog.value = false
		await refresh()
	}
	catch {
		message.value = t('iw.member.actionError')
	}
	finally {
		busy.value = false
	}
}

// 订单详情只对下单会员开放。分享可预览的行程文本，避免向收件人发送需本人登录的地址。
const preview = ref(false)
const copied = ref(false)
const copyFailed = ref(false)
const shareText = ref('')
function reviewItinerary() {
	const rows = detail.value?.lines || []
	shareText.value = [t('share.defaultTitle'), ...rows.map((item) => {
		const days = parseItinerary(item.itineraryDetail)
		return [
			[item.destination || field('lt', item.lineType), period(item.startDate, item.endDate)].filter(Boolean).join(' · '),
			...days.filter(day => day.title).map(day => day.title),
		].join('\n')
	})].join('\n\n')
	copied.value = copyFailed.value = false
	preview.value = true
}
async function share() {
	try {
		if (navigator.share) {
			await navigator.share({ title: t('share.metaTitle'), text: shareText.value })
			preview.value = false
		}
		else {
			await navigator.clipboard.writeText(shareText.value)
			copied.value = true
		}
	}
	catch (e) {
		if (!(e instanceof DOMException && e.name === 'AbortError'))
			copyFailed.value = true
	}
}
const nativeShare = ref(false)
onMounted(() => {
	nativeShare.value = typeof navigator.share === 'function'
})
</script>

<template>
	<IwAccount :back="`${$path('/user/my-travel')}?tab=${tab}`" :back-label="t('iw.member.title')" :title="title" :label="category(detail?.orderType)" :description="date(detail?.createTime)">
		<template #actions>
			<div v-if="detail" class="booking-actions">
				<span class="booking-status">{{ status(tab, detail.status) }}</span>
				<IwButton variant="link" arrow :to="$path('/user/travel-support')">
					{{ t('travelSupport.title') }}
				</IwButton>
				<IwButton v-if="order && detail.lines?.length" variant="outline" @click="reviewItinerary">
					{{ t('iw.member.share') }} <IwIcon name="out" />
				</IwButton>
			</div>
		</template>
		<IwLoadState :pending="pending" :error="!!error" :missing="!detail" @retry="refresh()">
			<div v-if="detail" class="booking-columns">
				<div class="booking-stack">
					<IwSupportContact
						v-if="order && detail.status === 1 && canRequest" :config="config" :pending="loadingConfig" :error="!!configError"
						:link="$path(`${supportPath}&kind=URGENT`)" @retry="reloadConfig()"
					>
						{{ t('travelSupport.urgentRequest') }}
					</IwSupportContact>
					<div v-if="order && detail.status === 2 && detail.lines?.some(canRateTravelLine)" class="booking-actions">
						<IwButton :to="$path(`${supportPath}&kind=REVIEW`)" variant="outline" arrow>
							{{ t('travelSupport.kind.REVIEW') }}
						</IwButton>
					</div>
					<IwDialog v-if="order" v-model="preview" :title="t('iw.member.share')">
						<div class="booking-stack">
							<p>{{ t('iw.member.shareHint') }}</p>
							<IwInput v-model="shareText" type="textarea" rows="6" :label="t('iw.member.copy')" readonly />
							<p v-if="copyFailed || copied" role="status">
								{{ t(copied ? 'travel.order.copied' : 'iw.member.shareFailed') }}
							</p>
							<IwButton @click="share">
								{{ t(nativeShare ? 'travel.order.share' : 'iw.member.copyText') }}
							</IwButton>
						</div>
					</IwDialog>
					<section v-if="detail.itinerarySummary" class="iw-panel booking-stack plan">
						<h2 class="iw-title">
							{{ t('travel.common.itineraryOverview') }}
						</h2>
						<p class="booking-copy">
							{{ detail.itinerarySummary }}
						</p>
					</section>
					<IwServiceLine
						v-for="item in detail.lines" :key="item.id" :line="item" :order="!!order" :pre-order-id="id"
						:status="detail.status" :currency="detail.currency" :allow-payment="usd" :support-path="canRequest && item.lineStatus !== 9 ? supportPath : undefined" @report="ask('report', $event)"
					/>
					<IwStorySubmission v-if="order && detail.status === 2" :key="detail.id" :order-id="detail.id" />
					<p v-if="!detail.lines?.length && !detail.itinerarySummary" class="iw-panel">
						{{ t('iw.member.unavailable') }}
					</p>
				</div>
				<aside class="booking-stack">
					<section class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('travel.common.feeSummary') }}
						</h2>
						<IwFacts
							v-if="detail.onlineAmount != null || detail.thirdPartyAmount != null" stacked :items="[
								{ label: t('travel.order.onlinePay'), value: detail.onlineAmount != null ? bookingAmount(detail.onlineAmount, detail.currency) : '' },
								{ label: t('travel.order.thirdPartyPay'), value: detail.thirdPartyAmount != null ? bookingAmount(detail.thirdPartyAmount, detail.currency) : '' },
							]"
						/>
						<div class="booking-total booking-row">
							<span>{{ t('travel.common.total') }}</span><strong>{{ bookingAmount(detail.totalAmount, detail.currency) }}</strong>
						</div>
						<IwFacts
							v-if="detail.thirdPartyName || detail.thirdPartyInfo" :items="[
								{ label: t('travel.common.payee'), value: detail.thirdPartyName },
								{ label: t('travel.common.payeeInfo'), value: detail.thirdPartyInfo },
							]"
						/>
						<IwSupportRules :config="config" />
						<IwButton v-if="configError" variant="link" @click="reloadConfig()">
							{{ t('iw.retryLoad') }}
						</IwButton>
						<p v-if="openQuote && !usd" class="booking-meta">
							{{ t('iw.member.legacyQuote') }}
						</p>
						<IwButton v-if="canConfirm" :loading="busy" @click="ask('confirm')">
							{{ t(detail.orderType === 1 ? 'bookingFlow.confirmTrip' : 'travel.preorder.confirm') }}
						</IwButton>
						<IwButton v-if="canCancel" class="booking-danger" variant="link" :disabled="busy" @click="ask('cancel')">
							{{ cancelLabel }}
						</IwButton>
						<IwButton v-if="canRequest || linked" variant="link" :to="$path(supportPath)" arrow>
							{{ t('wink.afterSales') }}
						</IwButton>
						<template v-if="linked">
							<p>{{ t('travel.preorder.convertedNotice') }}</p>
							<IwButton :to="$path(`/user/travel-order/${detail.orderId}`)" arrow>
								{{ t('travel.preorder.viewOrder') }}
							</IwButton>
						</template>
					</section>
					<section v-if="links?.sourcePreOrderId" class="iw-panel booking-stack">
						<IwButton variant="link" :to="$path(`/user/preorder/${links.sourcePreOrderId}`)" arrow>
							{{ t('bookingFlow.trip') }}
						</IwButton>
					</section>
					<section v-if="links && (links.escorts.length || (tripId && links.availableSegments.length))" class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('bookingFlow.hosts') }}
						</h2>
						<p class="booking-meta">
							{{ t('bookingFlow.independent') }}
						</p>
						<article v-for="item in links.escorts" :key="item.inquiryId" class="booking-stack linked-quote">
							<div class="booking-row">
								<strong>{{ item.destination }}</strong>
								<span class="booking-status">
									{{ item.orderId ? status('order', item.orderStatus) : item.quotePreOrderId ? status('preorder', item.quoteStatus) : status('escort', item.status) }}
								</span>
							</div>
							<p>{{ period(item.startDate, item.endDate) }}<span v-if="item.timeSlot"> · {{ field('ts', item.timeSlot) }}</span></p>
							<strong v-if="item.amount != null">{{ bookingAmount(item.amount, item.currency) }}</strong>
							<IwButton v-if="item.orderId" variant="outline" :to="$path(`/user/travel-order/${item.orderId}`)" arrow>
								{{ t('bookingFlow.order') }}
							</IwButton>
							<IwButton v-else-if="item.quotePreOrderId" variant="outline" :to="$path(`/user/preorder/${item.quotePreOrderId}`)" arrow>
								{{ t('bookingFlow.quote') }}
							</IwButton>
							<IwButton variant="link" :to="$path(`/user/escort/${item.inquiryId}`)" arrow>
								{{ t('bookingFlow.request') }}
							</IwButton>
						</article>
						<template v-if="tripId">
							<IwButton
								v-for="(segment, index) in links.availableSegments" :key="index"
								variant="outline" :to="`${$path('/companion')}?preOrderId=${tripId}&segment=${index}#cp-form`" arrow
							>
								{{ t('bookingFlow.add') }} · {{ segment.destination }}
							</IwButton>
						</template>
					</section>
					<TravelTimeline v-if="!order" :pre-order-id="id" />
				</aside>
				<IwDialog v-model="dialog" :title="heading">
					<form class="booking-stack" @submit.prevent="submit">
						<p v-if="action === 'cancel'">
							{{ t('iw.member.cancelWarning') }}
						</p>
						<template v-else>
							<IwSupportRules v-if="action === 'confirm'" :config="config" />
							<template v-if="action === 'report'">
								<p>{{ t('iw.member.remainingHelp') }}</p>
								<strong v-if="line?.remainingAmount != null">{{ t('iw.member.remaining') }} · {{ bookingAmount(line.remainingAmount, line.currency ?? detail.currency) }}</strong>
							</template>
							<IwInput v-else v-model="remark" :label="t('travel.preorder.remark')" type="textarea" />
							<p v-if="action === 'confirm' && needsReceipt" class="booking-meta">
								{{ t('iw.member.receiptHint') }}
							</p>
							<IwInput
								v-if="action === 'report' || needsReceipt" v-model="proof" type="url" :required="action === 'confirm'"
								:error="proofError" placeholder="https://"
								:label="t(action === 'report' ? 'travel.order.proofOptional' : 'travel.preorder.proofUrl')"
								@update:model-value="proofError = ''"
							/>
						</template>
						<p v-if="message" class="iw-error" role="alert">
							{{ message }}
						</p>
						<div class="booking-actions">
							<IwButton type="submit" :loading="busy">
								{{ action === 'cancel' ? cancelLabel : t(action === 'report' ? 'iw.member.report' : 'travel.preorder.confirm') }}
							</IwButton>
							<IwButton variant="link" :disabled="busy" @click="dialog = false">
								{{ t(action === 'cancel' ? 'iw.member.keep' : 'iw.member.close') }}
							</IwButton>
						</div>
					</form>
				</IwDialog>
			</div>
		</IwLoadState>
	</IwAccount>
</template>

<style scoped>
.linked-quote { border-top: 1px solid var(--iw-border); padding-top: var(--iw-space-4); }
.plan { background: var(--iw-mist); }
</style>
