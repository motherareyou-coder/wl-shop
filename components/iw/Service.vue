<script setup lang="ts">
defineOptions({ name: 'IwService' })
defineProps<{ full?: boolean }>()
const destination = defineModel<string>('destination', { default: '' })
const route = useRoute()
const enquiry = ref<{ focusForm: () => Promise<void> }>()
function focusForm() {
	return enquiry.value?.focusForm()
}
defineExpose({ focusForm })
// 人员卡片没有头像时用常驻城市的分类封面垫底：和页头的分类树一起等，否则服务端渲染时照片可能还没出来（水合不一致）
const [, { team }] = await Promise.all([useGuideCategories(), useTravelTeam()])
const host = computed(() => team.value.find(person => String(person.id) === (route.query.preferredProviderId || route.query.host)))
const source = useTripSource()
if (source.value.destinationId && !source.value.preOrderId && !destination.value) {
	const places = await useDestinations()
	destination.value = places.find(place => place.id === source.value.destinationId)?.name || ''
}
const services = ref<string[]>([])
const activity = ref('')

if (!source.value.preOrderId && !destination.value) {
	const selectedCity = typeof route.query.city === 'string' ? route.query.city : ''
	destination.value = selectedCity || host.value?.baseLocation || ''
	if (!destination.value && route.query.journey) {
		const trips = await useAllTrips()
		const trip = trips.find(item => String(item.id) === route.query.journey)
		if (trip)
			destination.value = tripCaption(trip, await useDestinations()) || tripDisplayName(trip)
	}
}
</script>

<template>
	<IwPlannerFrame :mode="full ? 'full' : 'companion'" :host="host?.name" :destination="destination">
		<IwEnquiryForm
			ref="enquiry" v-model:activity="activity" v-model:destination="destination" v-model:services="services"
			:full="full" :host="host?.name" :providers="team"
		/>
	</IwPlannerFrame>
</template>
