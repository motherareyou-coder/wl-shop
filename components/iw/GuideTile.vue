<script setup lang="ts">
import type { GuideSummary } from '~/composables/useGuideApi'

defineOptions({ name: 'IwGuideTile' })
defineProps<{ guide: GuideSummary }>()
</script>

<template>
	<NuxtLink class="j-card" :to="$path(`/articles/${guide.id}`)">
		<div v-if="guide.picUrl" class="j-visual">
			<TripPhoto :src="guide.picUrl" :alt="guide.title" sizes="(max-width:720px) 94vw, (max-width:1024px) 46vw, 31vw" />
		</div>
		<div class="j-card-text">
			<div class="j-label">
				{{ guide.categoryName || $t('explore.tips') }}
			</div>
			<h3 class="j-subhead">
				{{ guide.title }}
			</h3>
			<p v-if="guide.introduction">
				{{ guide.introduction }}
			</p>
			<span class="j-route">{{ $t('explore.readGuide') }} <IwIcon name="right" /></span>
		</div>
	</NuxtLink>
</template>
