<script setup lang="ts">
defineOptions({ name: 'ReturnRequest' })
definePageMeta({ layout: 'travel', title: 'ReturnRequest', key: route => route.fullPath.split('#')[0] })
const { t } = useI18n()
useSEO({ title: t('iw.member.apply'), noIndex: true })
</script>

<template>
	<IwOrderFeedback />
</template>
