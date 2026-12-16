<script setup lang="ts">
// 行程卡：封面照片 + 标题 + 天数/人数/预算 + 概览，整卡可点。
// 首页定制区、定制页行程区、行程列表页共用同一张卡，样式只维护这一处。
// 关联了真实订单的行程才显示客户署名和「已验证订单」；其余一律按示例行程展示
defineOptions({ name: 'TripCard' })

const props = withDefaults(defineProps<{
	item: any
	// 紧凑卡（首页 4 列窄栏）：只留短字段，不显示预算和概览，避免长文本换行撑乱卡片
	compact?: boolean
	heading?: 'h2' | 'h3' | 'h4'
}>(), {
	compact: false,
	heading: 'h3',
})

const { t } = useI18n()
const to = $path(`/case/${props.item.id}`)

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
	<NuxtLink :to="to" class="trip-card" :class="{ 'trip-card--compact': compact }">
		<div class="trip-card__media">
			<TripPhoto
				v-if="item.picUrl"
				:src="item.picUrl"
				:alt="title"
				class="trip-card__image"
				:width="640"
				:height="427"
				sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 33vw"
			/>
			<span v-else class="trip-card__media-fallback">{{ destination }}</span>
			<span class="trip-card__badge">{{ verified ? t('tour.caseDetail.verifiedOrder') : t('tour.caseList.sampleBadge') }}</span>
			<span v-if="days" class="trip-card__days">{{ t('tour.caseList.daysLabel', { n: days }) }}</span>
		</div>
		<div class="trip-card__body">
			<p v-if="kind && !compact" class="trip-card__kind">
				{{ kind }}
			</p>
			<component :is="heading" class="trip-card__title">
				{{ title }}
			</component>
			<p v-if="item.people" class="trip-card__people">
				{{ item.people }}
			</p>
			<p v-if="!compact && item.budget" class="trip-card__budget">
				{{ item.budget }}
			</p>
			<p v-if="!compact && item.introduction" class="trip-card__overview">
				{{ item.introduction }}
			</p>
			<div class="trip-card__footer">
				<span v-if="verified" class="trip-card__author">
					{{ item.author }} · {{ item.date }}
				</span>
				<span class="trip-card__link">{{ t('tour.caseList.viewStory') }} →</span>
			</div>
		</div>
	</NuxtLink>
</template>

<style lang="scss" scoped>
.trip-card {
	background: var(--background-white, #fff);
	border: 1px solid #f0ebe0 /* 整站暖描边（旅行组件统一） */;
	border-radius: 12px;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	text-decoration: none;
	color: inherit;
	box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
	transition: transform 0.3s, box-shadow 0.3s, border-color 0.3s;

	&:hover {
		transform: translateY(-3px);
		border-color: var(--brand-orange, #A16207);
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);

		.trip-card__image {
			transform: scale(1.04);
		}

		.trip-card__link {
			color: var(--brand-orange, #A16207);
		}
	}
}

/* ===== 封面 ===== */
.trip-card__media {
	position: relative;
	aspect-ratio: 3 / 2;
	overflow: hidden;
	background: linear-gradient(135deg, #44403C, #1C1917);
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.trip-card__image {
	width: 100%;
	height: 100%;
	object-fit: cover;
	transition: transform 0.4s;
}

/* 没有封面时用目的地名占位（深色底 + 浅金字） */
.trip-card__media-fallback {
	color: rgba(202, 138, 4, 0.5);
	font-size: 18px;
	font-weight: 600;
	text-align: center;
	padding: 0 12px;
}

.trip-card__badge {
	position: absolute;
	top: 10px;
	left: 10px;
	background: rgba(28, 25, 23, 0.7);
	backdrop-filter: blur(4px);
	color: #D4A437;
	font-size: 12px;
	font-weight: 600;
	padding: 3px 10px;
	border-radius: 999px;
}

.trip-card__days {
	position: absolute;
	top: 10px;
	right: 10px;
	background: rgba(0, 0, 0, 0.6);
	color: #fff;
	font-size: 12px;
	padding: 3px 10px;
	border-radius: 999px;
}

/* ===== 内容 ===== */
.trip-card__body {
	padding: 16px 18px 18px;
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
}

.trip-card__kind {
	font-size: 12px;
	color: var(--text-tertiary, #898989);
	margin: 0 0 6px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.trip-card__title {
	font-size: 16px;
	font-weight: 700;
	line-height: 1.4;
	color: var(--text-base, #191919);
	margin: 0 0 8px;
	/* 标题最多两行 */
	display: -webkit-box;
	-webkit-line-clamp: 2;
	line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.trip-card__people,
.trip-card__budget {
	font-size: 13px;
	color: var(--text-secondary, #6b6b6b);
	margin: 0 0 4px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.trip-card__budget {
	color: var(--brand-orange, #A16207);
	font-weight: 600;
}

.trip-card__overview {
	font-size: 13px;
	line-height: 1.7;
	color: var(--text-secondary, #6b6b6b);
	margin: 8px 0 14px;
	display: -webkit-box;
	-webkit-line-clamp: 3;
	line-clamp: 3;
	-webkit-box-orient: vertical;
	overflow: hidden;
	flex: 1;
}

.trip-card__footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	margin-top: auto;
	padding-top: 12px;
	border-top: 1px solid #f0ebe0;
}

.trip-card__author {
	font-size: 12px;
	color: var(--text-tertiary, #898989);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.trip-card__link {
	font-size: 13px;
	font-weight: 600;
	color: var(--brand-orange, #A16207);
	white-space: nowrap;
	transition: color 0.25s;
}

/* ===== 紧凑卡（首页 4 列）===== */
.trip-card--compact {
	box-shadow: none;

	.trip-card__body {
		padding: 12px 14px 14px;
	}

	.trip-card__title {
		font-size: 15px;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		margin-bottom: 6px;
	}

	.trip-card__people {
		margin-bottom: 0;
	}

	.trip-card__footer {
		padding-top: 10px;
	}
}
</style>
