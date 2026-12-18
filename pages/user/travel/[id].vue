<script setup lang="ts">
defineOptions({ name: 'TravelInquiryDetails' })
definePageMeta({ layout: 'travel', title: 'Travel Inquiry Details' })
const { t } = useI18n()
useSEO({ title: t('travel.inquiry.seo'), noIndex: true })
</script>

<template>
	<IwInquiryDetail />
</template>
