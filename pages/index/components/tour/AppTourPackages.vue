<script setup lang="ts">
defineOptions({ name: 'AppTourPackages' })

// 特色路线：从行程库里按关键词挑 4 条旗舰路线，卡片直接链到对应的行程详情。
// 用关键词匹配而不是写死编号：后台删改行程后不会留下死链，匹配不到的卡片退回定制页。
// 关键词带上标题里的分隔点（如 "Yunnan ·"），这样"云南慢游"之类的新行程不会顶掉这四条经典路线
const flagshipRoutes = [
	{
		key: 'silkroad',
		keywords: ['Silk Road ·'],
		fallbackDays: '12',
	},
	{
		key: 'yunnan',
		keywords: ['Yunnan ·'],
		fallbackDays: '8',
	},
	{
		key: 'tibet',
		keywords: ['Tibet ·'],
		fallbackDays: '10',
	},
	{
		key: 'jiangnan',
		keywords: ['Jiangnan Water Towns ·'],
		fallbackDays: '6',
	},
]

// 行程库全站共用一份请求（见 useTripApi），和顶部导航菜单、/case 列表页同源。
// 这一块是首页到行程详情的主要内链来源，必须服务端渲染（SEO 规范 §1.2）；
// 接口异常时为空数组，四张卡都退回定制页，不留空位
const trips = await useAllTrips()

const routes = flagshipRoutes.map((route) => {
	const trip = trips.find(t => route.keywords.some(k => String(t?.title || '').includes(k)))
	return {
		...route,
		id: trip?.id || 0,
		picUrl: trip?.picUrl || '',
		// 匹配到行程就用行程库里的标题和概览；没有就用语言包里的兜底文案
		title: trip?.title || '',
		introduction: trip?.introduction || '',
		days: trip?.days || route.fallbackDays,
	}
})

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}
</script>

<template>
	<section class="tour-packages site-grid site-grid--vertical-100 site-grid--full">
		<header class="tour-packages__header">
			<h2 class="tour-packages__title">
				{{ tr('tour.packages.heading', 'Signature Routes') }}
			</h2>
			<p class="tour-packages__subtitle">
				{{ tr('tour.packages.subheading', 'Four flagship routes, planned day by day') }}
			</p>
		</header>

		<div class="tour-packages__grid site-container">
			<NuxtLink
				v-for="route in routes"
				:key="route.key"
				:to="route.id ? $path(`/case/${route.id}`) : $path('/custom')"
				class="tour-packages__card"
			>
				<div
					class="tour-packages__image-wrap"
					:class="{ 'tour-packages__image-wrap--placeholder': !route.picUrl }"
				>
					<TripPhoto
						v-if="route.picUrl"
						:src="route.picUrl"
						:alt="route.title"
						class="tour-packages__image"
						:width="800"
						:height="600"
						sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 25vw"
					/>
					<span v-else class="tour-packages__placeholder-text">
						{{ tr(`tour.packages.${route.key}.alt`, '') }}
					</span>
					<span class="tour-packages__days">{{ route.days }} {{ tr('tour.packages.days', 'days') }}</span>
				</div>
				<div class="tour-packages__info">
					<h3 class="tour-packages__card-title">
						<template v-if="route.title">
							{{ route.title }}
						</template>
						<template v-else>
							{{ tr(`tour.packages.${route.key}.title`, '') }}
						</template>
					</h3>
					<p class="tour-packages__card-desc">
						{{ route.introduction || tr(`tour.packages.${route.key}.desc`, '') }}
					</p>
					<span class="tour-packages__link">
						{{ route.id ? tr('tour.packages.viewItinerary', 'View Itinerary') : tr('tour.packages.customize', 'Customize This Route') }} →
					</span>
				</div>
			</NuxtLink>
		</div>
	</section>
</template>

<style lang="scss">
@import url('./AppTourPackages.scss');
</style>
