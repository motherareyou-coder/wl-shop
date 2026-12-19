<script setup lang="ts">
defineOptions({ name: 'AppTourGuide' })

// 对接旅行文章体系（promotion/mall-article，与导航菜单同一套数据）—— 遵守 API 规范：SSR。
// 注意不是旧的 promotion/article（商城积分 / 会员说明，不属于旅行攻略）
const guides = await useGuides({ pageSize: 4 }, 'home-guides')
</script>

<template>
	<IwSection
		:title="$t(guides.length ? 'tour.guide.heading' : 'planning.title')" :intro="$t(guides.length ? 'tour.guide.subheading' : 'planning.intro')"
		:to="$path('/articles')" :action="$t('tour.guide.viewAll')"
	>
		<IwRail v-if="guides.length" :label="$t('tour.guide.heading')">
			<GuideCard v-for="guide in guides" :key="guide.id" :item="guide" />
		</IwRail>
		<IwPlanningCards v-else />
	</IwSection>
</template>
