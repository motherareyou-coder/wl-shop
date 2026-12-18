<script setup lang="ts">
defineOptions({ name: 'PreOrderDetails' })
definePageMeta({ layout: 'travel', title: 'Pre-order Details' })
const { t } = useI18n()
useSEO({ title: t('travel.preorder.seo'), noIndex: true })
</script>

<template>
	<IwBookingDetail />
</template>
