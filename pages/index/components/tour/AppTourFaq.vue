<script setup lang="ts">
defineOptions({ name: 'AppTourFaq' })
// 首页的常见问题来自后台（场景 home），按后台排序显示；页面上的结构化数据用同一份数据生成。
// 后台还没有配置时不显示这一块
const questions = (await useFaqList('home')).map(item => ({ q: item.question, a: item.answer }))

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
	script: questions.length ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(faqJson).replace(/</g, '\\u003C') }] : [],
})
</script>

<template>
	<IwFaq v-if="questions.length" id="faq" :questions="questions" accented />
</template>
