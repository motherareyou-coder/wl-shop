<script setup lang="ts">
import type { Booking } from '~/types/travel'
import { parseItinerary } from '~/types/travel'

defineOptions({ name: 'TravelItineraryShare' })
definePageMeta({ title: 'Travel Itinerary', layout: 'travel' })
const { t } = useI18n()
const { domain } = useRuntimeConfig().public
useSEO({
	title: t('share.metaTitle'),
	description: t('share.metaDescription'),
	noIndex: true,
	breadcrumbs: [{ name: t('home'), url: domain }],
})

const user = useUserStore()
const id = parseRouteId(useRoute().params.id)
const { date, category } = useBookingLabels()
// 只序列化行程摘要和公开展示字段，避免将费用、联系人或服务人员带到分享内容。
const { data, pending, error, refresh } = await useAsyncData(`itinerary-${user.id || 0}-${id}`, async () => {
	if (!id || !user.accessToken)
		return { available: false }
	const order = await $api<Booking>('travel/order/get', { params: { id } })
	if (!order || Number(order.id) !== id)
		return { available: false }
	const first = order.lines?.[0]
	const days = parseItinerary(first?.itineraryDetail).map(({ day, title, desc }) => ({ day, title, desc }))
	return {
		available: true,
		summary: order.itinerarySummary,
		type: order.orderType,
		destination: first?.destination,
		date: first?.startDate,
		days: days.length ? JSON.stringify(days) : '',
	}
})
</script>

<template>
	<IwAccount :label="category(data?.type) || t('share.defaultType')" :title="pending ? t('share.loading') : data?.available ? data.destination || t('share.defaultTitle') : t('share.fallbackTitle')" :description="data?.available ? date(data.date) : pending || error ? '' : t('share.fallbackDesc')" photo>
		<IwNotice v-if="error && !pending" kind="error" :message="t('iw.member.unable')" @retry="refresh()" />
		<div v-else-if="data?.available" class="booking-columns">
			<section class="iw-panel booking-stack">
				<h2 class="iw-title">
					{{ t('share.itinerary') }}
				</h2>
				<p v-if="data.summary" class="booking-copy">
					{{ data.summary }}
				</p>
				<IwItinerary v-if="data.days" :detail="data.days" />
			</section>
			<aside class="iw-panel booking-stack">
				<h2 class="iw-title">
					{{ t('share.ctaTitle') }}
				</h2>
				<p>{{ t('share.ctaDesc') }}</p>
				<IwButton :to="$path('/custom')" arrow>
					{{ t('share.cta') }}
				</IwButton>
			</aside>
		</div>
		<IwButton v-else-if="!pending" :to="$path('/custom')" arrow>
			{{ t('share.cta') }}
		</IwButton>
	</IwAccount>
</template>
