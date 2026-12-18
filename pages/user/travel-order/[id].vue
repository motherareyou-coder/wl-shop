<script setup lang="ts">
defineOptions({ name: 'TravelOrderDetails' })
definePageMeta({ layout: 'travel', title: 'Travel Order Details' })
const { t } = useI18n()
useSEO({ title: t('travel.order.seo'), noIndex: true })
</script>

<template>
	<IwBookingDetail order />
</template>
