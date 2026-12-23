<script setup lang="ts">
defineOptions({ name: 'CustomCases' })

// 行程参考：来自 promotion/case-share 接口（topHome 优先），无静态兜底。
// 展示的是规划团队整理的示例行程（卡片上标 Sample Itinerary），不写成客户故事。
// 服务端渲染（SEO 规范 §1.2），接口异常时为空数组，整块隐藏
const cases = ref<any[]>(await useFeaturedCases(3))
// 数据带：后台「站点数字」里已开启的数字；没有配置时不显示这一行，不写占位数字
const stats = await useSiteStats()

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}
</script>

<template>
	<!-- 没有可展示的行程时整块隐藏，不留空标题区 -->
	<section v-if="cases.length" class="custom-cases">
		<div class="custom-cases__inner site-container">
			<header class="custom-cases__header">
				<div class="custom-cases__eyebrow">
					{{ tr('tour.customPage.casesEyebrow', 'Sample Itineraries') }}
				</div>
				<h2 class="custom-cases__title">
					{{ tr('tour.customPage.casesHeading', 'Start From a Sample Itinerary') }}
				</h2>
				<p class="custom-cases__subtitle">
					{{ tr('tour.customPage.casesSub', 'Day-by-day routes written by our planners') }}
				</p>
				<!-- 数据带只展示后台登记的数字；评价数、满意度这类未经核实的占位数字不上线 -->
				<div v-if="stats.length" class="custom-cases__stats">
					<span v-for="item in stats" :key="item.label"><b>{{ item.value }}</b> {{ item.label }}</span>
				</div>
			</header>

			<div class="custom-cases__grid">
				<TripCard v-for="item in cases" :key="item.id" :item="item" />
			</div>

			<div class="custom-cases__more">
				<NuxtLink :to="$path('/case')" class="custom-cases__more-link">
					{{ tr('tour.customPage.viewAllCases', 'View All Itineraries') }} →
				</NuxtLink>
			</div>
		</div>
	</section>
</template>

<style lang="scss">
@import url('./CustomCases.scss');
</style>
