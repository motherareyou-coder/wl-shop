<script setup lang="ts">
defineOptions({ name: 'AppTourFaq' })

// FAQ（FAQPage schema・AI 引擎引用率最高，见 SEO 规范 §3.1 / §4.2）
const faqs = [
	{
		qKey: 'tour.faq.q1',
		qFallback: '私人定制旅行怎么收费？',
		aKey: 'tour.faq.a1',
		aFallback: 'iswink 提供免费的行程规划咨询服务，仅在您确认行程后收取实际的服务费用。由于直连本地旅行社，我们的价格通常比市面低 20-30%，且全程透明无隐藏费用。',
	},
	{
		qKey: 'tour.faq.q6',
		qFallback: '行程是纯私人的吗？会不会拼团？',
		aKey: 'tour.faq.a6',
		aFallback: '是的，每一条定制行程都只属于您自己这一行人。全程乘坐您的专属车辆、配司机，需要时配专属导游。我们不会往您的行程里加入其他客人，也没有强制购物点。',
	},
	{
		qKey: 'tour.faq.q7',
		qFallback: '行程可以改吗？出发后还能调整吗？',
		aKey: 'tour.faq.a7',
		aFallback: '可以。初版方案只是起点，我们会根据您的意见免费修改，直到您满意。出行途中，当天的安排也可以和司机、导游商量调整：晚点出发、多待一会儿，或者干脆休息半天。涉及酒店、交通、门票的改动要看当天的资源情况，我们会先把可能产生的差价告诉您，由您决定。',
	},
	{
		qKey: 'tour.faq.q2',
		qFallback: '定制行程一般需要多久？',
		aKey: 'tour.faq.a2',
		aFallback: '提交需求后，规划师会在 24 小时内联系您。一般 2-3 天内即可完成初版方案，根据您的反馈调整至满意为止，通常 3-7 天可敲定最终行程。',
	},
	{
		qKey: 'tour.faq.q3',
		qFallback: '情感陪伴服务包含什么？',
		aKey: 'tour.faq.a3',
		aFallback: '情感陪伴服务提供专业的陪侍团队，涵盖浪漫时刻策划、商务活动陪同、文化导览、特色体验等。所有服务人员经过严格筛选培训，注重隐私与品质。',
	},
	{
		qKey: 'tour.faq.q4',
		qFallback: '如何保证旅行安全？',
		aKey: 'tour.faq.a4',
		aFallback: '我们提供多重安全保障：资金第三方托管、7×24 小时中文管家支持、持牌正规资质、灵活退改政策。出行期间任何问题都可即时联系管家处理。',
	},
	{
		qKey: 'tour.faq.q5',
		qFallback: '支持哪些目的地？',
		aKey: 'tour.faq.a5',
		aFallback: '目前覆盖中国 200+ 城市，重点目的地包括北京、云南、西藏、丝绸之路沿线、江浙沪、川渝等。我们持续拓展新的本地合作资源，欢迎咨询特定目的地。',
	},
	{
		qKey: 'tour.faq.q8',
		qFallback: '我的个人资料会怎么处理？',
		aKey: 'tour.faq.a8',
		aFallback: '您的资料只用于规划和预订您的行程，只提供给行程中确实需要的酒店、司机和导游，不会出售，也不会用于您没有订阅的营销。您随时可以要求我们删除您的资料。',
	},
]

const qa = (k: string, fb: string) => ($t(k) !== k ? $t(k) : fb)

// FAQPage 结构化数据
const faqJson = {
	'@context': 'https://schema.org',
	'@type': 'FAQPage',
	'mainEntity': faqs.map(f => ({
		'@type': 'Question',
		'name': qa(f.qKey, f.qFallback),
		'acceptedAnswer': {
			'@type': 'Answer',
			'text': qa(f.aKey, f.aFallback),
		},
	})),
}

useHead({
	script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(faqJson) }],
})
</script>

<template>
	<section id="faq" class="iw-section">
		<div class="iw-grid iw-container">
			<h2 class="iw-heading">
				{{ $t('iw.faq') }}
			</h2>
			<div class="questions">
				<details v-for="(item, i) in faqs" :key="item.qKey" name="questions" :open="i === 0">
					<summary>{{ qa(item.qKey, item.qFallback) }} <IwIcon name="down" /></summary>
					<p>{{ qa(item.aKey, item.aFallback) }}</p>
				</details>
			</div>
		</div>
	</section>
</template>

<style scoped>
section { background: var(--iw-mist); scroll-margin-top: var(--iw-bar); }
h2 { grid-column: span 4; text-wrap: balance; }
.questions { grid-column: span 8; border-top: 1px solid var(--iw-border); }
details { border-bottom: 1px solid var(--iw-border); }
summary { display: flex; justify-content: space-between; align-items: center; cursor: pointer; padding-block: 20px; gap: 16px; font-weight: var(--iw-medium); }
summary::-webkit-details-marker { display: none; }
details[open] svg { transform: rotate(180deg); }
p { font-size: var(--iw-small); margin: 0 0 20px; }
@media (max-width: 1024px) {
	h2, .questions { grid-column: 1/-1; }
}
</style>
