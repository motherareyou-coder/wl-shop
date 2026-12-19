<script setup lang="ts">
import { journeyExtras } from '~/config/tour-packages'

defineOptions({ name: 'IwJourneyRequest' })
const props = defineProps<{ journey?: string }>()
const extras = ref<string[]>([])
const path = useLocalePath()
const router = useRouter()
const enquiry = computed(() => router.resolve({
	path: path('/custom'),
	query: { journey: props.journey, extras: extras.value.join(',') || undefined },
	hash: '#custom-form',
}).fullPath)
</script>

<template>
	<div class="iw-panel request">
		<h2 class="iw-title">
			{{ $t('journeys.compare') }}
		</h2>
		<p>{{ $t('journeys.compareText') }}</p>
		<div class="options">
			<label v-for="item in journeyExtras" :key="item" class="iw-choice">
				<input v-model="extras" type="checkbox" :value="item">
				{{ $t(`travel.custom.addonsList.${item}`) }}
			</label>
		</div>
		<IwButton :to="enquiry" arrow>
			{{ $t(journey ? 'journeys.plan' : 'journeys.request') }}
		</IwButton>
	</div>
</template>

<style scoped>
.request { display:grid; justify-items:start; gap:18px; background:var(--iw-surface); padding:var(--iw-padding); border-radius:var(--iw-r-card); border:1px solid var(--iw-border); }
.options { display:flex; flex-wrap:wrap; gap:8px; }
.iw-choice:has(:checked) { background:var(--iw-selected); border-color:var(--iw-brand); }
input { accent-color:var(--iw-brand); width:17px; height:17px; }
p { color:var(--iw-muted); max-width:62ch; }
</style>
