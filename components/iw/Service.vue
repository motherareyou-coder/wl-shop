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
const [, { team }, places] = await Promise.all([useGuideCategories(), useTravelTeam(), useDestinations()])
const source = useTripSource()
const hostId = ref(source.value.preferredProviderId)
const host = computed(() => team.value.find(person => person.id === hostId.value && person.name.trim()))
watch(() => source.value.preferredProviderId, (id) => {
	hostId.value = id
	if (host.value && !source.value.preOrderId && !route.query.city && !source.value.destinationId)
		destination.value = host.value.baseLocation || host.value.cities[0] || ''
})
if (source.value.destinationId && !source.value.preOrderId && !destination.value) {
	destination.value = places.find(place => place.id === source.value.destinationId)?.name || ''
}
const services = ref<string[]>([])
const activity = ref('')

if (!source.value.preOrderId && !destination.value) {
	const selectedCity = typeof route.query.city === 'string' ? route.query.city : ''
	destination.value = selectedCity || host.value?.baseLocation || host.value?.cities[0] || ''
	if (!destination.value && route.query.journey) {
		const trips = await useAllTrips()
		const trip = trips.find(item => String(item.id) === route.query.journey)
		if (trip)
			destination.value = tripCaption(trip, places) || tripDisplayName(trip)
	}
}
</script>

<template>
	<IwPlannerFrame :mode="full ? 'full' : 'companion'" :host="host?.name" :host-id="host?.id" :destination="destination">
		<IwEnquiryForm
			ref="enquiry" v-model:activity="activity" v-model:destination="destination" v-model:services="services"
			v-model:host-id="hostId" :full="full" :providers="team" :places="places"
		/>
	</IwPlannerFrame>
</template>
