<script setup lang="ts">
defineOptions({ name: 'AppTourFaq' })
// 首页的常见问题来自后台（场景 home），按后台排序显示；页面上的结构化数据用同一份数据生成。
const allQuestions = (await useFaqList('home')).map(item => ({ q: item.question, a: item.answer }))

const questions = allQuestions.slice(0, 5)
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
	<section class="help iw-container">
		<div class="iw-grid">
			<div id="responsibility" class="responsibility">
				<h2 class="iw-heading">
					{{ $t('explore.after') }} <span class="iw-heading__accent">{{ $t('explore.trip') }}</span>
				</h2>
				<article>
					<IwIcon name="map" />
					<div><h3>{{ $t('explore.agency') }}</h3><p>{{ $t('explore.agencyText') }}</p></div>
				</article>
				<article>
					<IwIcon name="shield" />
					<div><h3>{{ $t('explore.provider') }}</h3><p>{{ $t('explore.providerText') }}</p></div>
				</article>
			</div>
			<div id="faq" class="faq">
				<h2 class="iw-heading">
					{{ $t('explore.common') }} <span class="iw-heading__accent">{{ $t('explore.questions') }}</span>
				</h2>
				<details v-for="(item, i) in questions" :key="item.q" :open="i === 0">
					<summary>{{ item.q }} <IwIcon name="down" /></summary>
					<p>{{ item.a }}</p>
				</details>
				<IwButton v-if="allQuestions.length > questions.length" variant="link" :to="$path('/help#faq')" arrow>
					{{ $t('explore.allQuestions') }}
				</IwButton>
				<IwButton v-if="!questions.length" variant="link" to="#consult" arrow>
					{{ $t('wink.home.planner') }}
				</IwButton>
			</div>
		</div>
	</section>
</template>
