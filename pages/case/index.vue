<script setup lang="ts">
import type { CaseShareVO } from '~/composables/useCaseShareApi'
import type { GuideCategory } from '~/composables/useGuideApi'
import { findCategoryPath, flattenCategories, useGuideCategories } from '~/composables/useGuideApi'

defineOptions({ name: 'TripList' })
definePageMeta({
	layout: 'travel',
	title: 'Trip Ideas',
})

// SEO
const route = useRoute()
const router = useRouter()
const { domain } = useRuntimeConfig().public
const [{ data, pending, error, refresh }, { data: categoryTree }] = await Promise.all([useTripDirectory(), useGuideCategories()])
const caseList = computed<CaseShareVO[]>(() => data.value || [])

// 按分类筛选：导航菜单和攻略页用 ?categoryId= 链过来（分类名称来自后台分类树）。
// 链过来的一般是子分类（目的地、看点），所以要沿分类树往子级里找
const categories = computed<GuideCategory[]>(() => flattenCategories(categoryTree.value))
const selectedCategoryId = computed(() => {
	const n = Number(route.query.categoryId)
	return Number.isInteger(n) && n > 0 ? n : 0
})
const selectedCategory = computed(() => findCategoryPath(categories.value, selectedCategoryId.value).at(-1) || null)

useSEO({
	routeKey: 'caseList',
	get noIndex() {
		return !caseList.value.length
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
const { t } = useI18n()
const styles = ['business', 'family', 'romantic', 'culture', 'special', 'team']
const cityFilter = ref('')
const duration = ref('')
const style = ref('')
const lengths = computed(() => [...new Set(caseList.value.map(trip => trip.days).filter(n => n > 0))].sort((a, b) => a - b))
watch(() => route.query, (query) => {
	cityFilter.value = String(query.categoryId || '')
	duration.value = String(query.days || '')
	style.value = String(query.style || '')
}, { immediate: true })

const filtered = computed(() => caseList.value.filter((trip) => {
	if (selectedCategoryId.value && ![...trip.categoryIds, ...trip.destinationIds || []].includes(selectedCategoryId.value))
		return false
	if (route.query.days && trip.days !== Number(route.query.days))
		return false
	return !route.query.style || trip.type === route.query.style
}))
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
			<NuxtLink class="link" :to="chosenCity ? `${$path('/custom')}?destinationId=${chosenCity.id}&destination=${encodeURIComponent(chosenCity.name)}#custom-form` : $path('/custom')">
				{{ $t('explore.ownTrip') }} <IwIcon name="right" />
			</NuxtLink>
		</header>
		<form class="j-filters" @submit.prevent="search">
			<label>
				<span>{{ $t('iw.destination') }}</span>
				<select v-model="cityFilter" name="city">
					<option value="">{{ $t('explore.allDestinations') }}</option>
					<option v-if="selectedCategory && !chosenCity" :value="String(selectedCategory.id)">{{ selectedCategory.name }}</option>
					<option v-for="city in cities" :key="city.id" :value="String(city.id)">{{ city.name }}</option>
				</select>
			</label>
			<label>
				<span>{{ $t('explore.duration') }}</span>
				<select v-model="duration" name="length">
					<option value="">{{ $t('explore.time') }}</option>
					<option v-for="n in lengths" :key="n" :value="String(n)">{{ t('explore.days', { n }) }}</option>
				</select>
			</label>
			<label>
				<span>{{ $t('explore.style') }}</span>
				<select v-model="style" name="style">
					<option value="">{{ $t('explore.styles') }}</option>
					<option v-for="key in styles" :key="key" :value="key">{{ t(`tour.caseList.filter${key[0].toUpperCase()}${key.slice(1)}`) }}</option>
				</select>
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
				<IwJourneyTile v-for="trip in filtered" :key="trip.id" :trip="trip" :cities="cities" />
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
					<NuxtLink :to="$path('/custom')" class="link">
						{{ t('explore.request') }} <IwIcon name="right" />
					</NuxtLink>
				</div>
			</div>
			<IwJourneyPlan v-if="filtered.length" :city="chosenCity" />
		</template>
	</div>
</template>
