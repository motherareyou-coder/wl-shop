<script setup lang="ts">
defineOptions({ name: 'CustomFaq' })
// 定制页的常见问题来自后台（场景 custom），按后台排序显示；页面上的结构化数据用同一份数据生成。
// 后台还没有配置时不显示这一块
const questions = (await useFaqList('custom')).map(item => ({ q: item.question, a: item.answer }))
useHead({ script: questions.length
	? [{ type: 'application/ld+json', innerHTML: JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'FAQPage',
			'mainEntity': questions.map(item => ({
				'@type': 'Question',
				'name': item.q,
				'acceptedAnswer': { '@type': 'Answer', 'text': item.a },
			})),
		}) }]
	: [] })
</script>

<template>
	<IwFaq v-if="questions.length" id="faq" :questions="questions" />
</template>
