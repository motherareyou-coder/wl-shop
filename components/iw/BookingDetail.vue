<script setup lang="ts">
import type { Booking, BookingLine } from '~/types/travel'
import { fmtYuan } from '~/types/travel'

defineOptions({ name: 'IwBookingDetail' })
const props = defineProps<{ order?: boolean }>()
const { t } = useI18n()
const path = useLocalePath()
const { date, status, category } = useBookingLabels()
const tab = props.order ? 'order' : 'preorder'
const id = Number(useRoute().params.id)
const preorder = usePreOrderApi()
const travel = useTravelOrderApi()
const { data: result, pending, error, refresh } = await useMemberRecord<Booking>(props.order ? 'travel/order/get' : 'travel/pre-order/get', id)
const detail = computed(() => result.value?.record)
const canConfirm = computed(() => !props.order && Number(detail.value?.status) === 1)
const canCancel = computed(() => (props.order ? [0, 1] : [0, 1, 2]).includes(Number(detail.value?.status)))
const linked = computed(() => !props.order && Number(detail.value?.status) === 4 && detail.value?.orderId)
const title = computed(() => detail.value ? `${t(`travel.${tab}.titlePrefix`)} ${detail.value.no || detail.value.orderNo || `#${id}`}` : t(`iw.member.${tab}`))
const cancelLabel = computed(() => t(props.order ? 'travel.order.cancelOrder' : 'travel.preorder.cancel'))
const action = ref<'cancel' | 'confirm' | 'report'>('confirm')
const dialog = ref(false)
const busy = ref(false)
const message = ref('')
const remark = ref('')
const proof = ref('')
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
	proof.value = remark.value = message.value = ''
	dialog.value = true
}
async function submit() {
	if (busy.value || !detail.value)
		return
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

const copied = ref(false)
const copyLink = ref('')
async function share() {
	const url = window.location.origin + path(`/share/travel-order/${id}`)
	copyLink.value = ''
	try {
		if (navigator.share) {
			await navigator.share({ title: t('share.metaTitle'), url })
		}
		else {
			await navigator.clipboard.writeText(url)
			copied.value = true
		}
	}
	catch (e) {
		if (!(e instanceof DOMException && e.name === 'AbortError'))
			copyLink.value = url
	}
}
</script>

<template>
	<IwAccount :back="`${$path('/user/my-travel')}?tab=${tab}`" :back-label="t('iw.member.title')" :title="title" :label="category(detail?.orderType)" :description="date(detail?.createTime)">
		<template #actions>
			<div v-if="detail" class="booking-actions">
				<span class="booking-status">{{ status(tab, detail.status) }}</span>
				<IwButton v-if="order" variant="outline" @click="share">
					{{ t(copied ? 'travel.order.copied' : 'iw.member.share') }} <IwIcon name="out" />
				</IwButton>
			</div>
		</template>
		<IwLoadState :pending="pending" :error="!!error" :missing="!detail" @retry="refresh()">
			<div v-if="detail" class="booking-columns">
				<div class="booking-stack">
					<div v-if="copyLink" class="iw-panel">
						<p role="status">
							{{ t('iw.member.shareFailed') }}
						</p>
						<IwInput v-model="copyLink" :label="t('iw.member.copy')" readonly />
					</div>
					<section v-if="detail.itinerarySummary" class="iw-panel booking-stack plan">
						<h2 class="iw-title">
							{{ t('travel.common.itineraryOverview') }}
						</h2>
						<p class="booking-copy">
							{{ detail.itinerarySummary }}
						</p>
					</section>
					<IwServiceLine v-for="item in detail.lines" :key="item.id" :line="item" :order="order" :pre-order-id="id" :status="detail.status" @report="ask('report', $event)" />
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
								{ label: t('travel.order.onlinePay'), value: detail.onlineAmount != null ? fmtYuan(detail.onlineAmount) : '' },
								{ label: t('travel.order.thirdPartyPay'), value: detail.thirdPartyAmount != null ? fmtYuan(detail.thirdPartyAmount) : '' },
							]"
						/>
						<div class="booking-total booking-row">
							<span>{{ t('travel.common.total') }}</span><strong>{{ fmtYuan(detail.totalAmount) }}</strong>
						</div>
						<IwFacts
							v-if="detail.thirdPartyName || detail.thirdPartyInfo" :items="[
								{ label: t('travel.common.payee'), value: detail.thirdPartyName },
								{ label: t('travel.common.payeeInfo'), value: detail.thirdPartyInfo },
							]"
						/>
						<IwButton v-if="canConfirm" :loading="busy" @click="ask('confirm')">
							{{ t('travel.preorder.confirm') }}
						</IwButton>
						<IwButton v-if="canCancel" class="booking-danger" variant="link" :disabled="busy" @click="ask('cancel')">
							{{ cancelLabel }}
						</IwButton>
						<template v-if="linked">
							<p>{{ t('travel.preorder.convertedNotice') }}</p>
							<IwButton :to="$path(`/user/travel-order/${detail.orderId}`)" arrow>
								{{ t('travel.preorder.viewOrder') }}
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
							<template v-if="action === 'report'">
								<p>{{ t('iw.member.remainingHelp') }}</p>
								<strong v-if="line?.remainingAmount != null">{{ t('iw.member.remaining') }} · {{ fmtYuan(line.remainingAmount) }}</strong>
							</template>
							<IwInput v-else v-model="remark" :label="t('travel.preorder.remark')" type="textarea" />
							<IwInput v-model="proof" type="url" :label="t(action === 'report' ? 'travel.order.proofOptional' : 'travel.preorder.proofUrl')" />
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
.plan { background: var(--iw-mist); }
</style>
