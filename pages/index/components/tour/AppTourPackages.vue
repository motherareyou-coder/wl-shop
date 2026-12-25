<script setup lang="ts">
import type { CaseShareVO } from '~/composables/useCaseShareApi'
import type { WinkStory } from '~/composables/useTravelCatalog'

defineOptions({ name: 'AppTourPackages' })

const props = defineProps<{ trips: CaseShareVO[], story?: WinkStory }>()

// 经授权的客户案例优先占主位。没有案例时首条线路占主位，保留线路详情和定制入口。
function recommendation(item: CaseShareVO, isStory = false) {
	const parts = item.title.split('·').map(text => text.trim())
	return {
		path: `/${isStory ? 'case' : 'trips'}/${item.id}`,
		item,
		isStory,
		title: isStory ? item.title : parts[0] || item.title,
		stops: parts.slice(1, -1).join(' · '),
	}
}

const picks = computed(() => [
	...(props.story ? [recommendation(props.story, true)] : []),
	...props.trips.map(trip => recommendation(trip)),
].slice(0, 4))
</script>

<template>
	<IwSection
		v-if="picks.length" class="journeys"
		:title="$t('wink.home.tripIdeas')" :accent="$t('wink.home.customise')"
		:intro="$t('iw.signatureIntro')" :to="$path('/case')" :action="$t('wink.home.allTrips')"
	>
		<div class="journey-layout" :class="{ single: picks.length === 1 }">
			<NuxtLink
				v-for="({ path, title, item, stops, isStory }, i) in picks" :key="path"
				:to="$path(path)" :class="i === 0 ? 'feature' : 'sample'"
			>
				<div class="iw-photo">
					<IwIcon v-if="!item.picUrl" name="route" />
					<TripPhoto
						v-else :src="item.picUrl" :alt="item.title"
						:sizes="i === 0 ? '(max-width: 720px) 92vw, 46vw' : '(max-width: 1024px) 33vw, 18vw'"
					/>
				</div>
				<div class="detail">
					<p v-if="isStory || item.days || item.pace" class="iw-label">
						<span v-if="isStory">{{ $t('tour.caseDetail.verifiedOrder') }}</span>
						<span v-if="item.days">{{ $t('tour.caseList.daysLabel', { n: item.days }) }}</span>
						<span v-if="item.pace">{{ item.pace }}</span>
					</p>
					<h3 class="iw-title">
						{{ title }}
					</h3>
					<p v-if="stops || item.introduction" class="description">
						{{ i === 0 ? item.introduction || stops : stops || item.introduction }}
					</p>
					<span class="iw-link">{{ $t(isStory ? 'wink.readStory' : 'iw.view') }} <IwIcon name="right" /></span>
				</div>
			</NuxtLink>
			<div class="ask-planner">
				<span>{{ $t('wink.home.tailor') }}</span>
				<IwButton to="#consult" arrow>
					{{ $t('wink.home.planner') }}
				</IwButton>
			</div>
		</div>
	</IwSection>
</template>

<style scoped>
.journey-layout { display: grid; grid-template-columns: 1.06fr 1fr; column-gap: clamp(28px, 3.35vw, 56px); }
.feature, .sample { min-width: 0; color: inherit; }
.feature {
	grid-column: 1;
	grid-row: span 4;
	display: flex;
	flex-direction: column;
	border-radius: var(--iw-r-card);
	background: var(--iw-sand);
	overflow: hidden;
}
.iw-photo { position: relative; display: grid; place-items: center; background: var(--iw-mist); color: var(--iw-brand); overflow: hidden; }
.iw-photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.feature .iw-photo { flex: 1 0 auto; aspect-ratio: 1.86; border-radius: 0; }
.feature img { object-position: 50% 58%; }
.feature .detail { padding: 24px 28px 18px; }
.feature .iw-title { margin-block: 8px 12px; font-size: 1.625rem; }
.feature .iw-link { margin-top: 12px; }
.iw-label span + span::before { content: ' · '; }
.description { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.sample {
	grid-column: 2;
	display: grid;
	grid-template-columns: 38% minmax(0, 1fr);
	gap: 24px;
	align-items: center;
}
.sample + .sample { border-top: 1px solid var(--iw-border); margin-top: 16px; padding-top: 16px; }
.sample .iw-photo { aspect-ratio: 3/2; border-radius: var(--iw-r-card); }
.sample .iw-title { margin-block: 8px; }
.sample .description { font-size: var(--iw-small); -webkit-line-clamp: 2; }
.sample .iw-link { margin-top: 4px; }
.ask-planner {
	grid-column: 2;
	display: flex;
	flex-wrap: wrap;
	gap: 8px 16px;
	align-items: center;
	justify-content: space-between;
	padding-top: 20px;
	border-top: 1px solid var(--iw-border);
	margin-top: 20px;
	font-weight: var(--iw-medium);
}
.ask-planner .iw-action { min-height: var(--iw-target); }
@media (hover: hover) {
	a:hover .iw-title { color: var(--iw-brand); }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
	.iw-photo img { transition: transform .4s; }
	a:hover img { transform: scale(1.035); }
}
@media (max-width: 1199px) {
	.sample { gap: 16px; grid-template-columns: 33% minmax(0, 1fr); }
	.sample .iw-photo { aspect-ratio: 1; }
}
@media (min-width: 1025px) {
	.single { grid-template-columns: 1fr; }
	.single .feature { display: grid; grid-template-columns: 1fr 1fr; align-items: center; }
	.single .iw-photo { height: 100%; }
	.single .ask-planner { grid-column: 1; }
}
@media (min-width: 721px) and (max-width: 1024px) {
	.journey-layout { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px 20px; }
	.feature { display: grid; grid-template-columns: 1fr 1fr; grid-column: 1/-1; grid-row: auto; align-items: center; }
	.feature .iw-photo { height: 100%; min-height: 290px; aspect-ratio: auto; }
	.sample { display: flex; flex-direction: column; grid-column: auto; align-items: stretch; }
	.sample + .sample { margin: 0; padding: 0; border: none; }
	.sample .iw-photo { aspect-ratio: 1.5; }
	.sample .detail { display: flex; flex-direction: column; flex: 1; }
	.sample .iw-link { align-self: flex-start; margin-top: auto; }
	.ask-planner { grid-column: 1/-1; margin: 0; }
}
@media (max-width: 720px) {
	.journey-layout { display: block; }
	.feature { margin-bottom: 24px; }
	.feature .detail { padding: 18px 20px 14px; }
	.feature .iw-title { font-size: 1.375rem; }
	.sample { gap: 14px; }
	.sample .iw-title { font-size: 1.125rem; }
	.sample .iw-photo { aspect-ratio: .85; }
	.ask-planner { font-size: var(--iw-small); }
}
</style>
