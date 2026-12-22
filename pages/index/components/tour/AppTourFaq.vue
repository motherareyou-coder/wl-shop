<script setup lang="ts">
defineOptions({ name: 'AppTourFaq' })
const { t } = useI18n()
const questions = [1, 6, 7, 2, 3, 4, 5, 8].map(n => ({ q: t(`tour.faq.q${n}`), a: t(`tour.faq.a${n}`) }))

const faqJson = {
	'@context': 'https://schema.org',
	'@type': 'FAQPage',
	'mainEntity': questions.map(f => ({
		'@type': 'Question',
		'name': f.q,
		'acceptedAnswer': {
			'@type': 'Answer',
			'text': f.a,
		},
	})),
}

useHead({
	script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(faqJson) }],
})
</script>

<template>
	<IwFaq id="faq" :questions="questions" accented />
</template>
