<script setup lang="ts">
import type { CaseShareVO } from '~/composables/useCaseShareApi'
import type { GuideCategory } from '~/composables/useGuideApi'
import { categoryWithDescendants, findCategoryPath, flattenCategories, useGuideCategories } from '~/composables/useGuideApi'

defineOptions({ name: 'TripList' })
definePageMeta({
	layout: 'travel',
	title: 'Trip Ideas',
})

// SEO
const route = useRoute()
const router = useRouter()
const { domain } = useRuntimeConfig().public
const [{ data, pending, error, refresh }, { data: categoryTree, error: categoryError }] = await Promise.all([useTripDirectory(), useGuideCategories()])
const caseList = computed<CaseShareVO[]>(() => data.value || [])

// 按分类筛选：导航菜单和攻略页用 ?categoryId= 链过来（分类名称来自后台分类树）。
// 链过来的一般是子分类（目的地、看点），所以要沿分类树往子级里找
const categories = computed<GuideCategory[]>(() => flattenCategories(categoryTree.value))
const selectedCategoryId = computed(() => {
	const n = Number(route.query.categoryId)
	return Number.isInteger(n) && n > 0 ? n : 0
})
const selectedCategory = computed(() => findCategoryPath(categories.value, selectedCategoryId.value).at(-1) || null)

const filters = ['categoryId', 'days', 'style']
const hasFilter = computed(() => filters.some(key => route.query[key] !== undefined))
const invalidFilter = computed(() => filters.some((key) => {
	const value = route.query[key]
	return value !== undefined && (typeof value !== 'string' || !value || (key !== 'style' && !parseRouteId(value)))
}))

useSEO({
	routeKey: 'caseList',
	get noIndex() {
		return !!error.value || hasFilter.value || !caseList.value.length
	},
	get title() {
		return selectedCategory.value ? `${selectedCategory.value.name} - Trip Ideas` : undefined
	},
	get description() {
		return selectedCategory.value
			? `Sample itineraries for ${selectedCategory.value.name}, planned as private trips by the wink planning team.`
			: undefined
	},
	get breadcrumbs() {
		return [
			{ name: 'Home', url: domain },
			{ name: 'Trip Ideas', url: `${domain}/en/case` },
			...(selectedCategory.value ? [{ name: selectedCategory.value.name, url: `${domain}${route.path}?categoryId=${selectedCategory.value.id}` }] : []),
		]
	},
})

// 埋点
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'case-list' })

const cities = await useDestinations()
const chosenCity = computed(() => cities.find(city => city.id === selectedCategoryId.value))
const customPath = computed(() => ({
	path: '/custom',
	query: chosenCity.value ? { destinationId: String(chosenCity.value.id), destination: chosenCity.value.name } : {},
	hash: chosenCity.value ? '#custom-form' : '',
}))
const { t, te } = useI18n()
const cityFilter = ref('')
const duration = ref('')
const style = ref('')
const cityItems = computed(() => {
	const items = [{ value: '', label: t('explore.allDestinations') }]
	if (selectedCategory.value && !chosenCity.value)
		items.push({ value: String(selectedCategory.value.id), label: selectedCategory.value.name })
	return items.concat(cities.map(city => ({ value: String(city.id), label: city.name })))
})
const lengthItems = computed(() => {
	const lengths = new Set(caseList.value.map(trip => trip.days).filter(n => n > 0))
	const days = Number(route.query.days)
	if (Number.isInteger(days) && days > 0)
		lengths.add(days)
	return [
		{ value: '', label: t('explore.time') },
		...[...lengths].sort((a, b) => a - b).map(n => ({ value: String(n), label: t('explore.days', { n }) })),
	]
})
function styleKey(type: string) {
	return type === 'romance' ? 'romantic' : type
}
const styleItems = computed(() => {
	const styles = new Set(caseList.value.map(trip => styleKey(trip.type)).filter(Boolean))
	const items = [{ value: '', label: t('explore.styles') }]
	for (const value of styles) {
		const key = `tour.caseList.filter${value.charAt(0).toUpperCase()}${value.slice(1)}`
		items.push({ value, label: te(key) ? t(key) : value })
	}
	return items
})
watch(() => route.query, (query) => {
	cityFilter.value = String(query.categoryId || '')
	duration.value = String(query.days || '')
	style.value = styleKey(String(query.style || ''))
}, { immediate: true })

const categoryIds = computed(() => new Set([selectedCategoryId.value, ...categoryWithDescendants(selectedCategory.value)]))
const filtered = computed(() => caseList.value.filter((trip) => {
	if (invalidFilter.value)
		return false
	if (selectedCategoryId.value && ![...trip.categoryIds, ...trip.destinationIds || []].some(id => categoryIds.value.has(id)))
		return false
	if (route.query.days && trip.days !== Number(route.query.days))
		return false
	return !route.query.style || styleKey(trip.type) === styleKey(String(route.query.style))
}))
useDirectoryStatus(error.value || (route.query.categoryId && categoryError.value), hasFilter.value && !filtered.value.length)

function search() {
	router.push({
		path: route.path,
		query: { categoryId: cityFilter.value || undefined, days: duration.value || undefined, style: style.value || undefined },
	})
}
</script>

<template>
	<div class="itinerary j-page">
		<IwBreadcrumb class="j-crumbs" :items="[{ label: $t('explore.route') }]" />
		<header class="j-top">
			<div>
				<h1 class="j-title">
					{{ $t('explore.tripTitle') }} <em>{{ chosenCity?.name || selectedCategory?.name || $t('explore.china') }}</em>
				</h1>
				<p>{{ $t('explore.listIntro') }}</p>
			</div>
			<NuxtLink class="link" :to="$path(customPath)">
				{{ $t('explore.ownTrip') }} <IwIcon name="right" />
			</NuxtLink>
		</header>
		<form class="j-filters" :aria-label="t('explore.find')" @submit.prevent="search">
			<label>
				<span>{{ $t('iw.destination') }}</span>
				<IwSelect v-model="cityFilter" name="city" :label="t('iw.destination')" :items="cityItems" />
			</label>
			<label>
				<span>{{ $t('explore.duration') }}</span>
				<IwSelect v-model="duration" name="length" :label="t('explore.duration')" :items="lengthItems" />
			</label>
			<label>
				<span>{{ $t('explore.style') }}</span>
				<IwSelect v-model="style" name="style" :label="t('explore.style')" :items="styleItems" />
			</label>
			<button type="submit" class="btn">
				<IwIcon name="compass" /> {{ $t('explore.find') }}
			</button>
		</form>
		<IwNotice v-if="error" kind="error" :message="$t('iw.member.unable')" @retry="refresh()" />
		<template v-else-if="!pending">
			<div class="j-count">
				<span aria-live="polite">{{ t(filtered.length === 1 ? 'explore.one' : 'explore.count', { n: filtered.length }) }}</span>
				<NuxtLink v-if="selectedCategoryId || route.query.days || route.query.style" class="link" :to="$path('/case')">
					{{ t('explore.clear') }}
				</NuxtLink>
			</div>
			<div v-if="filtered.length" class="j-card-grid" :class="{ 'j-pair': [2, 4].includes(filtered.length), 'j-single': filtered.length === 1 }">
				<IwJourneyTile v-for="(trip, index) in filtered" :key="trip.id" directory :eager="index === 0" :trip="trip" :cities="cities" />
			</div>
			<div v-else class="j-empty">
				<h2 class="j-heading">
					{{ t('explore.noTrips') }}
				</h2>
				<p>{{ t('explore.tryAgain') }}</p>
				<div class="j-actions">
					<NuxtLink :to="$path('/case')" class="btn outline">
						{{ t('explore.show') }}
					</NuxtLink>
					<NuxtLink :to="$path(customPath)" class="link">
						{{ t('explore.request') }} <IwIcon name="right" />
					</NuxtLink>
				</div>
			</div>
			<IwJourneyPlan v-if="filtered.length" :city="chosenCity" />
		</template>
	</div>
</template>
