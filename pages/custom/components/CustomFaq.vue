<script setup lang="ts">
defineOptions({ name: 'CustomFaq' })
const { t } = useI18n()
const questions = [1, 2, 3, 4].map(n => ({ q: t(`journeys.planning.q${n}`), a: t(`journeys.planning.a${n}`) }))
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({
	'@context': 'https://schema.org',
	'@type': 'FAQPage',
	'mainEntity': questions.map(item => ({
		'@type': 'Question',
		'name': item.q,
		'acceptedAnswer': { '@type': 'Answer', 'text': item.a },
	})),
}) }] })
</script>

<template>
	<IwFaq id="faq" :questions="questions" />
</template>
