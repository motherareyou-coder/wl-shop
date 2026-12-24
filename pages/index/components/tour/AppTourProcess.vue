<script setup lang="ts">
defineOptions({ name: 'AppTourProcess' })

// 定制流程步骤（静态）―― 喂给 HowTo schema，AI 引擎引用率高
const steps = [
	{
		no: '01',
		titleKey: 'tour.process.step1.title',
		titleFallback: '提交需求',
		descKey: 'tour.process.step1.desc',
		descFallback: '在线填写旅行偏好、人数、预算等需求信息',
	},
	{
		no: '02',
		titleKey: 'tour.process.step2.title',
		titleFallback: '匹配方案',
		descKey: 'tour.process.step2.desc',
		descFallback: '资深规划师 24 小时内联系您，定制专属方案',
	},
	{
		no: '03',
		titleKey: 'tour.process.step3.title',
		titleFallback: '确认行程',
		descKey: 'tour.process.step3.desc',
		descFallback: '沟通调整至满意，确认行程细节并预订',
	},
	{
		no: '04',
		titleKey: 'tour.process.step4.title',
		titleFallback: '落地服务',
		descKey: 'tour.process.step4.desc',
		descFallback: '出行后 24 小时管家全程跟进，无忧出行',
	},
]

// HowTo 结构化数据（SEO 规范 §3.1 / §4.2，AI 引擎高引用率）
const stepName = (k: string, fb: string) => ($t(k) !== k ? $t(k) : fb)
const howToJson = {
	'@context': 'https://schema.org',
	'@type': 'HowTo',
	'name': stepName('tour.process.schemaName', '如何定制 wink 私人中国旅行'),
	'step': steps.map(s => ({
		'@type': 'HowToStep',
		'position': Number(s.no),
		'name': stepName(s.titleKey, s.titleFallback),
		'text': stepName(s.descKey, s.descFallback),
	})),
}

useHead({
	script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(howToJson).replace(/</g, '\\u003C') }],
})
</script>

<template>
	<IwSection :title="$t('iw.process')" tone="sand">
		<ol class="iw-grid-cards">
			<li v-for="step in steps" :key="step.no">
				<span aria-hidden="true">{{ step.no }}</span>
				<h3 class="iw-title">
					{{ $t(step.titleKey) }}
				</h3>
				<p>{{ $t(step.descKey) }}</p>
			</li>
		</ol>
	</IwSection>
</template>

<style scoped>
li { position: relative; }
li:not(:last-child)::after { content: ''; position: absolute; left: 58px; right: 0; top: 23px; border-top: 1px solid var(--iw-border); }
span { display: grid; place-items: center; color: var(--iw-brand); font-weight: var(--iw-medium); width: 46px; height: 46px; border: 1px solid currentColor; border-radius: 50%; }
h3 { margin: 16px 0 8px; }
p { font-size: var(--iw-small); }
@media (min-width: 721px) and (max-width: 1024px) {
	li:nth-child(2)::after { display: none; }
}
@media (max-width: 720px) {
	li { padding-left: 60px; }
	h3 { margin-top: 0; }
	span { position: absolute; left: 0; }
	li:not(:last-child)::after { left: 23px; top: 51px; bottom: -10px; border-top: 0; border-left: 1px solid var(--iw-border); }
}
</style>
