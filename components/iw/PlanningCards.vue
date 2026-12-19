<script setup lang="ts">
import { destinationPhotos } from '~/config/destinations'
import { planningGuides } from '~/config/planning-guides'

defineOptions({ name: 'IwPlanningCards' })
const props = defineProps<{ exclude?: string }>()
const items = computed(() => planningGuides.filter(item => item.key !== props.exclude).map(item => ({
	...item,
	cover: destinationPhotos.find(photo => photo.key === item.photo),
})))
</script>

<template>
	<div class="iw-grid-cards essentials" :class="{ pair: exclude }">
		<IwCard v-for="item in items" :key="item.key" :title="$t(`planning.${item.key}.title`)" :to="$path(`/articles/planning/${item.slug}`)" :action="$t('planning.read')">
			<template #media>
				<TripPhoto v-if="item.cover" :src="item.cover.photo" :alt="item.cover.alt" sizes="(max-width:720px) 100vw, 50vw" />
			</template>
			<p>{{ $t(`planning.${item.key}.lead`) }}</p>
		</IwCard>
	</div>
</template>

<style scoped>
.essentials { row-gap:var(--iw-space-8); }
p { color:var(--iw-muted); margin-top:var(--iw-space-2); }
@media (min-width:1025px) {
	.essentials { --iw-cols-cards:3; }
	.pair { --iw-cols-cards:2; }
}
</style>
