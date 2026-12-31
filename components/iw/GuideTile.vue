<script setup lang="ts">
import type { GuideSummary } from '~/composables/useGuideApi'

defineOptions({ name: 'IwGuideTile' })
defineProps<{ guide: GuideSummary, directory?: boolean, eager?: boolean }>()
</script>

<template>
	<NuxtLink class="j-card" :to="$path(`/articles/${guide.id}`)">
		<div v-if="guide.picUrl" class="j-visual">
			<TripPhoto :eager="eager" :src="guide.picUrl" :alt="guide.title" sizes="(max-width:720px) 94vw, (max-width:1024px) 46vw, 31vw" />
		</div>
		<div class="j-card-text">
			<div class="j-label">
				{{ guide.categoryName || $t('explore.tips') }}
			</div>
			<component :is="directory ? 'h2' : 'h3'" class="j-subhead">
				{{ guide.title }}
			</component>
			<p v-if="guide.introduction">
				{{ guide.introduction }}
			</p>
			<span class="j-route">{{ $t('explore.readGuide') }} <IwIcon name="right" /></span>
		</div>
	</NuxtLink>
</template>
