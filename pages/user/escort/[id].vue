<script setup lang="ts">
defineOptions({ name: 'HostInquiryDetails' })
definePageMeta({ layout: 'travel', title: 'Escort Inquiry Details' })
const { t } = useI18n()
useSEO({ title: t('travel.escort.seo'), noIndex: true })
</script>

<template>
	<IwInquiryDetail escort />
</template>
