<script setup lang="ts">
import type { SupportTicket } from '~/types/travel-support'

defineOptions({ name: 'TravelSupportList' })
definePageMeta({ layout: 'travel', title: 'Support & Refunds' })
const { t } = useI18n()
useSEO({ title: t('travelSupport.title'), noIndex: true })
const { date } = useBookingLabels()
const [support, list] = await Promise.all([
	useTravelSupportConfig(),
	useAPI<SupportTicket[]>('travel/after-sale/list'),
])
const { data: config, pending: loadingConfig, error: configError, refresh: reloadConfig } = support
const { data: tickets, pending, error, refresh } = list
</script>

<template>
	<IwAccount :back="$path('/user/my-travel')" :back-label="t('iw.member.title')" :title="t('travelSupport.title')">
		<div class="booking-stack">
			<IwSupportContact :config="config" :pending="loadingConfig" :error="!!configError" @retry="reloadConfig()" />
			<div class="booking-columns">
				<section class="booking-stack">
					<h2 class="iw-title">
						{{ t('travelSupport.history') }}
					</h2>
					<IwLoadState :pending="pending" :error="!!error" @retry="refresh()">
						<IwNotice v-if="!tickets?.length" :message="t('travelSupport.empty')" />
						<article v-for="ticket in tickets" :key="ticket.id" class="iw-panel booking-stack">
							<div class="booking-row">
								<span class="iw-label">{{ t('travelSupport.number', { id: ticket.id }) }}</span>
								<span class="booking-status">{{ t(`travelSupport.status.${ticket.status}`) }}</span>
							</div>
							<div>
								<h3 class="iw-title">
									{{ t(`travelSupport.kind.${ticket.kind}`) }}
								</h3>
								<p class="booking-meta">
									{{ ticket.bookingNo }} · {{ ticket.reason }}
								</p>
							</div>
							<p>{{ t(supportProgressKey(ticket)) }}</p>
							<div class="booking-row">
								<span class="booking-meta">{{ t('travelSupport.updated', { time: date(ticket.updatedAt) }) }}</span>
								<IwButton variant="link" arrow :to="$path(`/user/travel-support/${ticket.id}`)">
									{{ t('travelSupport.details') }}
								</IwButton>
							</div>
						</article>
					</IwLoadState>
				</section>
				<aside class="iw-panel booking-stack start">
					<h2 class="iw-title">
						{{ t('travelSupport.bookings') }}
					</h2>
					<p>{{ t('travelSupport.intro') }}</p>
					<p class="booking-meta">
						{{ t('travelSupport.specific') }}
					</p>
					<IwButton :to="`${$path('/user/my-travel')}?tab=order`" arrow>
						{{ t('travelSupport.order') }}
					</IwButton>
					<IwButton variant="outline" :to="`${$path('/user/my-travel')}?tab=preorder`" arrow>
						{{ t('travelSupport.quote') }}
					</IwButton>
				</aside>
			</div>
		</div>
	</IwAccount>
</template>

<style scoped>
@media (max-width: 1024px) {
	.start { grid-row: 1; gap: var(--iw-space-3); }
}
</style>
