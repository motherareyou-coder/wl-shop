<script setup lang="ts">
// 攻略卡：封面照片 + 分类 + 标题 + 摘要 + 日期 / 阅读时长，整卡可点。
// 攻略列表页和相关攻略共用；与行程卡（TripCard）同一套卡片语言
import type { GuideSummary } from '~/composables/useGuideApi'

defineOptions({ name: 'GuideCard' })

const props = withDefaults(defineProps<{
	item: GuideSummary
	heading?: 'h2' | 'h3'
}>(), {
	heading: 'h3',
})

const { t } = useI18n()
const to = $path(`/articles/${props.item.id}`)
</script>

<template>
	<NuxtLink :to="to" class="guide-card">
		<div class="guide-card__media">
			<TripPhoto
				v-if="item.picUrl"
				:src="item.picUrl"
				:alt="item.title"
				class="guide-card__image"
				:width="640"
				:height="427"
				sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 33vw"
			/>
			<span v-else class="guide-card__media-fallback">{{ item.categoryName || item.title }}</span>
			<span v-if="item.categoryName" class="guide-card__badge">{{ item.categoryName }}</span>
		</div>
		<div class="guide-card__body">
			<component :is="heading" class="guide-card__title">
				{{ item.title }}
			</component>
			<p v-if="item.introduction" class="guide-card__overview">
				{{ item.introduction }}
			</p>
			<div class="guide-card__footer">
				<span class="guide-card__meta">
					{{ item.date }}<template v-if="item.date"> · </template>{{ t('tour.guideList.readingTime', { n: item.readingMinutes }) }}
				</span>
				<span class="guide-card__link">{{ t('tour.guideList.readGuide') }} →</span>
			</div>
		</div>
	</NuxtLink>
</template>

<style lang="scss" scoped>
.guide-card {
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

		.guide-card__image {
			transform: scale(1.04);
		}

		.guide-card__link {
			color: var(--brand-orange, #A16207);
		}
	}
}

.guide-card__media {
	position: relative;
	aspect-ratio: 3 / 2;
	overflow: hidden;
	background: linear-gradient(135deg, #44403C, #1C1917);
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.guide-card__image {
	width: 100%;
	height: 100%;
	object-fit: cover;
	transition: transform 0.4s;
}

/* 没有封面时用分类名占位 */
.guide-card__media-fallback {
	color: rgba(202, 138, 4, 0.5);
	font-size: 18px;
	font-weight: 600;
	text-align: center;
	padding: 0 12px;
}

.guide-card__badge {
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
	max-width: calc(100% - 20px);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.guide-card__body {
	padding: 16px 18px 18px;
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
}

.guide-card__title {
	font-size: 17px;
	font-weight: 700;
	line-height: 1.4;
	color: var(--text-base, #191919);
	margin: 0 0 8px;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.guide-card__overview {
	font-size: 13px;
	line-height: 1.7;
	color: var(--text-secondary, #6b6b6b);
	margin: 0 0 14px;
	display: -webkit-box;
	-webkit-line-clamp: 3;
	line-clamp: 3;
	-webkit-box-orient: vertical;
	overflow: hidden;
	flex: 1;
}

.guide-card__footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	margin-top: auto;
	padding-top: 12px;
	border-top: 1px solid #f0ebe0;
}

.guide-card__meta {
	font-size: 12px;
	color: var(--text-tertiary, #898989);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.guide-card__link {
	font-size: 13px;
	font-weight: 600;
	color: var(--brand-orange, #A16207);
	white-space: nowrap;
	transition: color 0.25s;
}
</style>
