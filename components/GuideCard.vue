<script setup lang="ts">
// 攻略卡：封面照片 + 分类 + 标题 + 摘要 + 日期 / 阅读时长，整卡可点。
// 攻略列表页和相关攻略共用；与行程卡（TripCard）同一套卡片语言
import type { GuideSummary } from '~/composables/useGuideApi'

defineOptions({ name: 'GuideCard' })

withDefaults(defineProps<{
	item: GuideSummary
	heading?: 'h2' | 'h3'
}>(), {
	heading: 'h3',
})

const { t } = useI18n()
</script>

<template>
	<IwCard :to="$path(`/articles/${item.id}`)" :title="item.title" :heading="heading" :action="t('tour.guideList.readGuide')">
		<template #media>
			<TripPhoto v-if="item.picUrl" :src="item.picUrl" :alt="item.title" sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 33vw" />
			<span v-if="item.categoryName" class="iw-badge">{{ item.categoryName }}</span>
		</template>
		<p v-if="item.introduction">
			{{ item.introduction }}
		</p>
		<small>{{ [item.date, t('tour.guideList.readingTime', { n: item.readingMinutes })].filter(Boolean).join(' · ') }}</small>
	</IwCard>
</template>

<style scoped>
.iw-badge { position: absolute; left: 12px; bottom: 12px; }
p { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
</style>
