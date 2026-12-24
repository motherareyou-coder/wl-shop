<script setup lang="ts">
defineOptions({ name: 'AppTourGuide' })

defineProps<{ guides: import('~/composables/useGuideApi').GuideSummary[] }>()
</script>

<template>
	<IwSection
		v-if="guides.length"
		:title="$t('tour.guide.heading')" :intro="$t('tour.guide.subheading')"
		:to="$path('/articles')" :action="$t('tour.guide.viewAll')"
	>
		<IwRail :label="$t('tour.guide.heading')">
			<GuideCard v-for="guide in guides" :key="guide.id" :item="guide" />
		</IwRail>
	</IwSection>
</template>
