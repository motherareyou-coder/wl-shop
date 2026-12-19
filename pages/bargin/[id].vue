<script setup lang="ts">
defineOptions({ name: 'BargainDetail' })
definePageMeta({ layout: 'travel', title: 'Invite a friend', key: route => route.fullPath.split('#')[0] })
const { t } = useI18n()
const { shortDomain } = useRuntimeConfig().public
const id = parseRouteId(useRoute().params.id)
if (id === null)
	failDetailPage(null, 'Offer not found', 'Failed to load offer')
const { gtag } = useGtag()
gtag('event', 'screen_view', { app_name: shortDomain, screen_name: 'bargin-detail' })
useSEO({ routeKey: 'bargain', title: t('offers.bargain'), noIndex: true })
</script>

<template>
	<IwAccount :title="t('offers.bargain')" :back="$path('/bargin')" :back-label="t('iw.shop.shop')">
		<IwBargain :id="id" />
	</IwAccount>
</template>
