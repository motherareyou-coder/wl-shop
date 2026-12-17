<script setup lang="ts">
import type { CaseShareVO } from '~/composables/useCaseShareApi'

// 行程卡：封面照片 + 标题 + 天数/人数/预算 + 概览，整卡可点。
// 首页定制区、定制页行程区、行程列表页共用同一张卡，样式只维护这一处。
// 关联了真实订单的行程才显示客户署名和「已验证订单」；其余一律按示例行程展示
defineOptions({ name: 'TripCard' })

const props = withDefaults(defineProps<{
	item: CaseShareVO
	// 紧凑卡（首页 4 列窄栏）：只留短字段，不显示预算和概览，避免长文本换行撑乱卡片
	compact?: boolean
	heading?: 'h2' | 'h3' | 'h4'
}>(), {
	compact: false,
	heading: 'h3',
})

const { t } = useI18n()

const title = computed(() => String(props.item.title || ''))
// 标题形如「Yunnan · Kunming, Dali and Lijiang · 8 Days」，第一段是目的地
const destination = computed(() => title.value.split('·')[0].trim() || title.value)
const days = computed(() => Number(props.item.days) || 0)
const verified = computed(() => Number(props.item.orderId) > 0)

const typeKeyMap: Record<string, string> = {
	business: 'tour.caseList.filterBusiness',
	family: 'tour.caseList.filterFamily',
	romantic: 'tour.caseList.filterRomantic',
	culture: 'tour.caseList.filterCulture',
	special: 'tour.caseList.filterSpecial',
	team: 'tour.caseList.filterTeam',
}
const serviceKeyMap: Record<string, string> = {
	trip: 'tour.caseList.serviceTrip',
	assistant: 'tour.caseList.serviceAssistant',
	full: 'tour.caseList.serviceFull',
}
// 场景 · 定制类型（如「Family · Full Service」），两类都为空时不显示这一行
const kind = computed(() => {
	const type = props.item.type ? t(typeKeyMap[props.item.type] || '') : ''
	const service = props.item.serviceType ? t(serviceKeyMap[props.item.serviceType] || '') : ''
	return [type, service].filter(Boolean).join(' · ')
})
</script>

<template>
	<IwCard
		:to="$path(`/case/${item.id}`)" :title="compact ? destination : title" :heading="heading"
		:action="t('iw.view')" :aria-label="title"
	>
		<template #media>
			<div class="fallback" aria-hidden="true">
				{{ destination }}
			</div>
			<TripPhoto
				v-if="item.picUrl" class="cover" :src="item.picUrl" :alt="title"
				:width="640" :height="427"
				:sizes="compact ? '(max-width: 720px) 90vw, (max-width: 1024px) 50vw, 25vw' : '(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 33vw'"
			/>
			<span v-if="days" class="iw-badge days">{{ t('tour.caseList.daysLabel', { n: days }) }}</span>
			<span class="iw-badge status">{{ verified ? t('tour.caseDetail.verifiedOrder') : t('tour.caseList.sampleBadge') }}</span>
		</template>
		<p v-if="kind && !compact">
			{{ kind }}
		</p>
		<p v-if="item.people || (!compact && item.budget)">
			{{ [item.people, !compact && item.budget].filter(Boolean).join(' · ') }}
		</p>
		<p v-if="!compact && item.introduction" class="summary">
			{{ item.introduction }}
		</p>
		<small v-if="verified">{{ item.author }} · {{ item.date }}</small>
	</IwCard>
</template>

<style scoped>
.fallback { display: grid; place-items: center; height: 100%; font-size: var(--iw-title); color: var(--iw-brand); }
.cover { position: absolute; inset: 0; }
.days, .status { position: absolute; left: 12px; }
.days { top: 12px; }
.status { bottom: 12px; }
.summary { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
</style>
