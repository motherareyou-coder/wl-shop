<script setup lang="ts">
defineOptions({ name: 'CaseDetail' })
definePageMeta({ layout: 'travel', title: 'Traveller stories' })

const route = useRoute()
const id = parseRouteId(route.params.id)
if (id === null)
	failDetailPage(null, 'Story not found', 'Failed to load story')

// 只按显式迁移映射跳转，不能将所有客户案例编号当作线路编号。
const { data: target, error } = await useAPI<any>(`${catalogApi}/trip-get`, {
	params: { legacyCaseId: id },
	key: `legacy-trip-${id}`,
	transform: row => Number(row?.id) || 0,
})
if (error.value)
	failDetailPage(error.value, 'Story not found', 'Failed to resolve story')
if (target.value) {
	await navigateTo({ path: $path(`/trips/${target.value}`), query: route.query, hash: route.hash }, { redirectCode: 302, replace: true })
}
</script>

<template>
	<IwJourneyDetail v-if="!target" story />
</template>
