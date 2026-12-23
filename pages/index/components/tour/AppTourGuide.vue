<script setup lang="ts">
defineOptions({ name: 'AppTourGuide' })

// 对接旅行文章体系（promotion/mall-article，与导航菜单同一套数据）—— 遵守 API 规范：SSR。
// 注意不是旧的 promotion/article（商城积分 / 会员说明，不属于旅行攻略）。
// 没有已发布的攻略时整块不显示：原来顶在下面的 3 篇静态指南已迁入后台，审核发布后自然会出现在这里
const guides = await useGuides({ pageSize: 4 }, 'home-guides')
</script>

<template>
	<IwSection
		v-if="guides.length"
		:title="$t('tour.guide.heading')" :intro="$t('tour.guide.subheading')"
		:to="$path('/articles')" :action="$t('tour.guide.viewAll')"
	>
		<IwRail :label="$t('tour.guide.heading')">
			<GuideCard v-for="guide in guides" :key="guide.id" :item="guide" />
		</IwRail>
	</IwSection>
</template>
