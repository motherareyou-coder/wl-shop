<script setup lang="ts">
defineOptions({ name: 'CustomBottomCta' })

// 回滚到②区表单锚点
function scrollToForm() {
	document.getElementById('custom-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}
</script>

<template>
	<section class="custom-cta">
		<div class="custom-cta__inner site-container">
			<!-- 左：文案（与 Hero 的居中构图区分开） -->
			<div class="custom-cta__text">
				<h2 class="custom-cta__title">
					{{ tr('tour.customPage.bottomCtaTitle', '还在犹豫？前期咨询完全免费') }}
				</h2>
				<p class="custom-cta__desc">
					{{ tr('tour.customPage.bottomCtaDesc', '提交需求，规划师24小时内为您量身打造专属方案') }}
				</p>
				<p class="custom-cta__wechat">
					{{ tr('tour.customPage.wechat', '或添加微信 iswink_travel 1对1咨询') }}
				</p>
				<p class="custom-cta__trust">
					{{ tr('tour.customPage.trustLine', '持牌资质 · 资金托管 · 灵活退改 · 7×24 中文管家') }}
				</p>
			</div>

			<!-- 右：主按钮 + 交叉导流（陪侍/全套） -->
			<div class="custom-cta__actions">
				<button class="custom-cta__btn" @click="scrollToForm">
					{{ tr('tour.customPage.heroCta', '免费定制行程') }}
					<Icon name="icon:up" class="custom-cta__btn-icon" />
				</button>
				<div class="custom-cta__cross">
					<span>{{ tr('tour.ctaNav.crossHintCustom', '也需要陪侍陪伴？') }}</span>
					<NuxtLink :to="$path('/full')" class="custom-cta__cross-link">
						{{ tr('tour.ctaNav.full', '全套尊享定制') }} →
					</NuxtLink>
					<NuxtLink :to="$path('/companion')" class="custom-cta__cross-link">
						{{ tr('tour.ctaNav.assistant', '预约陪侍服务') }} →
					</NuxtLink>
				</div>
			</div>
		</div>
	</section>
</template>

<style lang="scss">
@import url('./CustomBottomCta.scss');
</style>
