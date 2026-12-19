<script setup lang="ts">
import { destinationPhotos } from '~/config/destinations'
import { tourPackages } from '~/config/tour-packages'

defineOptions({ name: 'AppTourPackages' })

// 特色路线：从行程库里按关键词挑 4 条旗舰路线，卡片直接链到对应的行程详情。
// 用关键词匹配而不是写死编号：后台删改行程后不会留下死链，匹配不到时指向可定制的路线参考。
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
// 接口异常时为空数组，显示对应的行程参考，不留空位
const trips = await useAllTrips()

const routes = flagshipRoutes.map((route) => {
	const trip = trips.find(t => route.keywords.some(k => String(t?.title || '').includes(k)))
	const key = route.key === 'jiangnan' ? 'hangzhou' : route.key
	const outline = tourPackages.find(item => item.key === key)
	return {
		...route,
		slug: outline?.slug,
		photo: destinationPhotos.find(photo => photo.key === key),
		id: trip?.id || 0,
		picUrl: trip?.picUrl || destinationPhotos.find(photo => photo.key === key)?.photo || '',
		// 匹配到行程就用行程库里的标题和概览；没有就用语言包里的兜底文案
		title: trip?.title || '',
		introduction: trip?.introduction || '',
		days: trip?.days || route.fallbackDays,
	}
})
</script>

<template>
	<IwSection :title="$t('iw.signature')" :intro="$t('iw.signatureIntro')" :to="$path('/packages')" :action="$t('journeys.nav')">
		<IwRail :label="$t('iw.signature')">
			<IwCard
				v-for="route in routes" :key="route.key"
				:to="route.id ? $path(`/case/${route.id}`) : $path(`/packages/${route.slug}`)"
				:title="route.title.split('·')[0].trim() || $t(`tour.packages.${route.key}.title`)"
				:action="route.id ? $t('iw.view') : $t('journeys.cta')"
			>
				<template #media>
					<span class="fallback">{{ $t(`tour.packages.${route.key}.alt`) }}</span>
					<TripPhoto v-if="route.picUrl" :src="route.picUrl" :alt="route.title || route.photo?.alt || ''" sizes="(max-width: 720px) 90vw, (max-width: 1024px) 50vw, 25vw" />
					<span class="iw-badge">{{ $t('tour.caseList.daysLabel', { n: route.days }) }}</span>
				</template>
				<p>{{ route.introduction || $t(`tour.packages.${route.key}.desc`) }}</p>
			</IwCard>
		</IwRail>
	</IwSection>
</template>

<style scoped>
.fallback, img { position: absolute; inset: 0; }
.fallback { display: grid; place-items: center; padding: 24px; color: var(--iw-brand); }
.iw-badge { position: absolute; top: 12px; left: 12px; }
p { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
</style>
