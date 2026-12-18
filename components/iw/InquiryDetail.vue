<script setup lang="ts">
import type { EscortInquiry, TravelInquiry } from '~/types/travel'
import { parseJsonArray } from '~/types/travel'

defineOptions({ name: 'IwInquiryDetail' })
const props = defineProps<{ escort?: boolean }>()
const { t } = useI18n()
const { date, period, status } = useBookingLabels()
const tab = props.escort ? 'escort' : 'travel'
const id = Number(useRoute().params.id)
const { data: result, pending, error, refresh } = await useMemberRecord<TravelInquiry & Partial<EscortInquiry>>(props.escort ? 'travel/escort-inquiry/get' : 'travel/inquiry/get', id)
const detail = computed(() => result.value?.record)
const facts = computed(() => {
	const d = detail.value
	if (!d)
		return []
	return [
		{ label: t(props.escort ? 'travel.escort.serviceDate' : 'travel.inquiry.travelDate'), value: period(d.startDate, d.endDate) },
		{ label: t('travel.inquiry.travelers'), value: d.travelerCount },
		{ label: t('travel.inquiry.budget'), value: d.budget },
		{ label: t('travel.inquiry.email'), value: d.email },
		{ label: t('travel.inquiry.phone'), value: d.mobile },
		{ label: t('travel.inquiry.preferences'), value: parseJsonArray(d.preferences).join(', ') },
		{ label: t('travel.escort.languageNeeds'), value: parseJsonArray(d.languageNeeds).join(', ') },
		{ label: t('travel.escort.serviceType'), value: parseJsonArray(d.serviceTypes).join(', ') },
		{ label: t('travel.escort.itinerary'), value: d.isOwnItinerary == null ? '' : t(d.isOwnItinerary ? 'travel.escort.ownItinerary' : 'travel.escort.needArrange') },
		{ label: t('travel.escort.itineraryDesc'), value: d.ownItineraryDesc },
		{ label: t(props.escort ? 'travel.escort.specialReq' : 'travel.inquiry.specialNeeds'), value: d.specialRequirements },
	]
})
</script>

<template>
	<IwAccount :back="`${$path('/user/my-travel')}?tab=${tab}`" :back-label="t('iw.member.title')" :title="detail?.destination || t(`iw.member.${tab}`)" :label="t(`iw.member.${tab}`)" :description="detail ? t('iw.member.request', { id }) : ''">
		<template #actions>
			<span v-if="detail" class="booking-status">{{ status(tab, detail.status) }}</span>
		</template>
		<IwLoadState :pending="pending" :error="!!error" :missing="!detail" @retry="refresh()">
			<div v-if="detail" class="booking-columns">
				<section class="iw-panel booking-stack">
					<div class="booking-row">
						<h2 class="iw-title">
							{{ t('iw.member.overview') }}
						</h2>
						<p v-if="date(detail.createTime)" class="booking-meta">
							{{ t('iw.member.submitted', { date: date(detail.createTime) }) }}
						</p>
					</div>
					<IwFacts :items="facts" />
					<div v-if="detail.preOrderId">
						<IwButton :to="$path(`/user/preorder/${detail.preOrderId}`)" arrow>
							{{ t('travel.common.viewPreOrderDetail') }}
						</IwButton>
					</div>
				</section>
				<TravelTimeline v-if="detail.preOrderId" :pre-order-id="detail.preOrderId" />
				<section v-else class="iw-panel booking-stack">
					<h2 class="iw-title">
						{{ t('iw.member.communication') }}
					</h2>
					<p class="booking-meta">
						{{ t('iw.member.noUpdates') }}
					</p>
				</section>
			</div>
		</IwLoadState>
	</IwAccount>
</template>
