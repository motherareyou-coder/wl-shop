<script setup lang="ts">
defineOptions({ name: 'AppTourGuide' })

// 对接旅行文章体系（promotion/mall-article，与导航菜单同一套数据）—— 遵守 API 规范：SSR。
// 注意不是旧的 promotion/article（商城积分 / 会员说明，不属于旅行攻略）
const guides = await useGuides({ pageSize: 4 }, 'home-guides')

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}
</script>

<template>
	<!-- 还没有已发布的攻略时整块隐藏，不留空标题区（接口异常同样是空数组） -->
	<section v-if="guides.length" class="tour-guide site-grid site-grid--vertical-100 site-grid--full">
		<header class="tour-guide__header">
			<h2 class="tour-guide__title">
				{{ tr('tour.guide.heading', 'China Travel Guide') }}
			</h2>
			<p class="tour-guide__subtitle">
				{{ tr('tour.guide.subheading', 'In-depth destination guides for a more confident trip') }}
			</p>
			<NuxtLink :to="$path('/articles')" class="tour-guide__more">
				{{ tr('tour.guide.viewAll', 'View All') }} →
			</NuxtLink>
		</header>

		<!-- 攻略卡片 -->
		<div class="tour-guide__grid site-container">
			<NuxtLink
				v-for="item in guides"
				:key="item.id"
				:to="$path(`/articles/${item.id}`)"
				class="tour-guide__card"
			>
				<div
					class="tour-guide__card-image-wrap"
					:class="{ 'tour-guide__card-image-wrap--placeholder': !item.picUrl }"
				>
					<TripPhoto
						v-if="item.picUrl"
						:src="item.picUrl"
						:alt="item.title"
						class="tour-guide__card-image"
						:width="640"
						:height="427"
						sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 25vw"
					/>
					<span v-else class="tour-guide__placeholder-text">
						{{ item.categoryName || item.title }}
					</span>
				</div>
				<div class="tour-guide__card-info">
					<h3 class="tour-guide__card-title">
						{{ item.title }}
					</h3>
					<p class="tour-guide__card-desc">
						{{ item.introduction }}
					</p>
				</div>
			</NuxtLink>
		</div>
	</section>
</template>

<style lang="scss">
@import url('./AppTourGuide.scss');
</style>
