<script setup lang="ts">
defineOptions({ name: 'CustomHero' })

// CTA 平滑滚动到表单锚点（CustomPlanZone 内 id="custom-form"）
function scrollToForm() {
	document.getElementById('custom-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}
</script>

<template>
	<section class="custom-hero">
		<div class="custom-hero__inner site-container">
			<!-- 文字列：置于照片背景右侧（布局见 scss） -->
			<div class="custom-hero__content">
				<div class="custom-hero__badge">
					✦ {{ tr('tour.banner.custom.badge', '中国私人定制旅行专家') }}
				</div>
				<h1 class="custom-hero__title">
					{{ tr('tour.customPage.heroTitle', '开启您的') }}<span>{{ tr('tour.customPage.heroTitleAccent', '专属') }}</span>{{ tr('tour.customPage.heroTitleSuffix', '中国之旅') }}
				</h1>
				<p class="custom-hero__subtitle">
					{{ tr('tour.customPage.heroSub', '资深规划师 1 对 1 服务 · 前期咨询完全免费') }}
				</p>
				<button class="custom-hero__cta" @click="scrollToForm">
					{{ tr('tour.customPage.heroCta', '免费定制行程') }}
					<Icon name="icon:down" class="custom-hero__cta-icon" />
				</button>
				<!-- 只留确认过的两个数字；原稿里还有一个写死的「4.9 评分」，没有任何评价数据支撑，已去掉 -->
				<p class="custom-hero__proof">
					<b>500+</b> {{ $t('travel.custom.localAgencies') }} · <b>{{ $t('travel.custom.experienceYears') }}</b> {{ $t('travel.custom.experience') }}
				</p>
			</div>
		</div>
	</section>
</template>

<style lang="scss">
@import url('./CustomHero.scss');
</style>
