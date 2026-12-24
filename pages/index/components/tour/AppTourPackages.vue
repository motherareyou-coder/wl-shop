<script setup lang="ts">
defineOptions({ name: 'AppTourPackages' })

const props = defineProps<{ trips: import('~/composables/useCaseShareApi').CaseShareVO[] }>()
const routes = props.trips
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
				:to="$path(`/trips/${route.id}`)"
				:title="route.destination"
				:action="$t('iw.view')"
			>
				<template #media>
					<span class="fallback">{{ route.title }}</span>
					<TripPhoto v-if="route.picUrl" :src="route.picUrl" :alt="route.title" sizes="(max-width: 720px) 90vw, (max-width: 1024px) 50vw, 25vw" />
					<span v-if="route.days" class="iw-badge">{{ $t('tour.caseList.daysLabel', { n: route.days }) }}</span>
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
