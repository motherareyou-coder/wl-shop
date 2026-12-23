<script setup lang="ts">
defineOptions({ name: 'AppTourPackages' })

// 特色路线：后台勾选了「置顶首页」的示例行程，按后台排序值从大到小取前 4 条，卡片直接链到行程详情。
// 哪几条上首页、什么顺序都由后台决定（行程表单里的「置顶首页」和「排序」），这里不按标题关键词挑。
// 行程库全站共用一份请求（见 useTripApi），和顶部导航菜单、/case 列表页同源。
// 这一块是首页到行程详情的主要内链来源，必须服务端渲染（SEO 规范 §1.2）；接口异常或后台还没置顶时整块不显示
const trips = await useAllTrips()

const routes = trips
	.filter(trip => trip.topHome)
	.slice(0, 4)
	.map((trip) => {
		// 行程标题通常为「目的地 · 途经地 · 天数」。长介绍留在详情页，首页展示同一条行程的途经地
		const title = String(trip?.title || '')
		const parts = title.split('·').map(part => part.trim())
		return {
			id: trip.id,
			picUrl: trip.picUrl || '',
			title,
			destination: parts[0],
			summary: parts.slice(1, -1).join(' · ') || String(trip?.introduction || '').trim(),
			days: trip.days,
		}
	})
</script>

<template>
	<IwSection v-if="routes.length" :title="$t('iw.signatureTitle')" :accent="$t('iw.signatureAccent')" :intro="$t('iw.signatureIntro')" :to="$path('/case')" :action="$t('tour.customPage.viewAllCases')">
		<IwRail :label="[$t('iw.signatureTitle'), $t('iw.signatureAccent')].join(' ')">
			<IwCard
				v-for="route in routes" :key="route.id"
				:to="$path(`/case/${route.id}`)"
				:title="route.destination"
				:action="$t('iw.view')"
			>
				<template #media>
					<span class="fallback">{{ route.title }}</span>
					<TripPhoto v-if="route.picUrl" :src="route.picUrl" :alt="route.title" sizes="(max-width: 720px) 90vw, (max-width: 1024px) 50vw, 25vw" />
					<span class="iw-badge">{{ $t('tour.caseList.daysLabel', { n: route.days }) }}</span>
				</template>
				<p v-if="route.summary">
					{{ route.summary }}
				</p>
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
