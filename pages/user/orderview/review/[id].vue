<script setup lang="ts">
defineOptions({ name: 'ProductReview' })
definePageMeta({ layout: 'travel', title: 'ProductReview', key: route => route.fullPath.split('#')[0] })
const { t } = useI18n()
useSEO({ title: t('iw.member.review'), noIndex: true })
</script>

<template>
	<IwOrderFeedback review />
</template>
