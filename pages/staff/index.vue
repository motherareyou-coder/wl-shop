<script setup lang="ts">
defineOptions({ name: 'StaffList' })
definePageMeta({ layout: 'travel', title: 'Service Team' })

// SEO
const route = useRoute()
const { domain } = useRuntimeConfig().public
// 人员卡片没有头像时用常驻城市的分类封面垫底：和页头的分类树一起等，否则服务端渲染时照片还没出来（水合不一致）
const [, { team, pending, error, refresh }] = await Promise.all([useGuideCategories(), useTravelTeam(), useAllTrips()])
const filters = ['city', 'interest', 'lang']
const hasFilter = computed(() => filters.some(key => route.query[key] !== undefined))
useSEO({
	get noIndex() { return !!error.value || hasFilter.value || !team.value.some(person => person.name.trim() && person.bio.trim()) },
	routeKey: 'staffList',
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Service Team', url: `${domain}${route.path}` },
	],
})

// 埋点
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'staff-list' })

const { t } = useI18n()
const router = useRouter()
const activeCategory = ref('all')
const activeLanguage = ref('all')
const searchQuery = ref('')
// 去掉接口标签中的空白和重复项。保留外链传入的筛选值，零结果时也能看清条件。
function options(values: string[], current: string, fallback: string, label: string) {
	const choices = new Map<string, string>()
	for (const value of values) {
		const text = typeof value === 'string' ? value.trim() : ''
		const key = text.toLowerCase()
		if (text && key !== fallback && !choices.has(key))
			choices.set(key, text)
	}
	if (current && current !== fallback)
		choices.set(current.toLowerCase(), current)
	return [
		{ value: fallback, label },
		...Array.from(choices.values()).sort().map(value => ({ value, label: value })),
	]
}
const cities = computed(() => options(
	team.value.flatMap(person => [person.baseLocation, ...person.cities]),
	searchQuery.value,
	'',
	t('explore.allCities'),
))
watch(() => route.query, (query) => {
	searchQuery.value = String(query.city || '')
	activeCategory.value = String(query.interest || 'all')
	activeLanguage.value = String(query.lang || 'all')
}, { immediate: true })

function filter() {
	router.push({
		path: route.path,
		query: {
			city: searchQuery.value || undefined,
			lang: activeLanguage.value !== 'all' ? activeLanguage.value : undefined,
			interest: activeCategory.value !== 'all' ? activeCategory.value : undefined,
		},
	})
}

const categories = computed(() => {
	const tags = team.value.flatMap(person => [...person.serviceTypes, ...person.specialties, ...person.skills])
	const items = options(tags, activeCategory.value, 'all', t('explore.anyInterest')).filter(item => item.value !== 'multilingual')
	if (team.value.some(person => person.languages.length > 1) || activeCategory.value === 'multilingual')
		items.push({ value: 'multilingual', label: t('tour.staffList.filterMultilingual') })
	return items
})
const languages = computed(() => options(team.value.flatMap(person => person.languages), activeLanguage.value, 'all', t('explore.languages')))

function includesTag(tags: string[] | undefined, tag: string) {
	return (tags || []).some(t => t.trim().toLowerCase() === tag.trim().toLowerCase())
}

const filteredStaff = computed(() => {
	if (filters.some(key => route.query[key] !== undefined && (typeof route.query[key] !== 'string' || !route.query[key]?.trim())))
		return []
	const query = searchQuery.value.trim().toLowerCase()
	return team.value.filter((person) => {
		const { languages, serviceTypes, specialties, skills, cities, role, name, baseLocation } = person
		if (activeLanguage.value !== 'all' && !includesTag(languages, activeLanguage.value))
			return false
		if (activeCategory.value === 'multilingual') {
			if (languages.length < 2)
				return false
		}
		else if (activeCategory.value !== 'all' && !includesTag([...serviceTypes, ...specialties, ...skills], activeCategory.value)) {
			return false
		}
		return !query || [name, role, baseLocation, ...specialties, ...cities, ...languages, ...skills, ...serviceTypes]
			.some(field => field.toLowerCase().includes(query))
	})
})
useDirectoryStatus(error.value, hasFilter.value && !filteredStaff.value.length)
</script>

<template>
	<div class="itinerary lo-shell directory">
		<div class="lo-intro">
			<div>
				<div class="eyebrow">
					{{ t('explore.hostTitle') }}
				</div>
				<h1>{{ t('explore.findHost') }} <em>{{ t('wink.home.localHost') }}</em></h1>
				<p>{{ t('explore.findIntro') }}</p>
			</div>
			<NuxtLink :to="$path('/stories')" class="link">
				{{ t('explore.readNotes') }} <IwIcon name="right" />
			</NuxtLink>
		</div>
		<form class="lo-filters" :aria-label="t('explore.hosts')" @change="filter" @submit.prevent="filter">
			<label>
				<span>{{ t('explore.city') }}</span>
				<IwSelect v-model="searchQuery" name="city" :label="t('explore.city')" :items="cities" />
			</label>
			<label>
				<span>{{ t('explore.language') }}</span>
				<IwSelect v-model="activeLanguage" name="lang" :label="t('explore.language')" :items="languages" />
			</label>
			<label>
				<span>{{ t('explore.interests') }}</span>
				<IwSelect v-model="activeCategory" name="interest" :label="t('explore.interests')" :items="categories" />
			</label>
			<NuxtLink class="lo-clear" :to="$path('/staff')">
				{{ t('explore.clear') }}
			</NuxtLink>
		</form>
		<p v-if="pending" role="status">
			{{ t('iw.loadingTeam') }}
		</p>
		<IwNotice v-else-if="error" kind="error" :message="t('iw.member.unable')" @retry="refresh()" />
		<template v-else>
			<div class="lo-meta">
				<strong role="status">{{ t(filteredStaff.length === 1 ? 'explore.oneHost' : 'explore.hostCount', { n: filteredStaff.length }) }}</strong>
				<span><IwIcon name="shield" /> {{ t('explore.checked') }}</span>
			</div>
			<div v-if="filteredStaff.length" class="lo-cards">
				<NuxtLink v-for="(member, index) in filteredStaff" :key="member.id" class="lo-person staff-card" :to="$path(`/staff/${member.id}`)">
					<div class="lo-portrait">
						<IwPortrait :item="member" :eager="index === 0" bare />
						<span v-if="member.baseLocation" class="lo-place"><IwIcon name="pin" /> {{ member.baseLocation }}</span>
					</div>
					<h2>{{ member.name }} <span class="lo-badge"><IwIcon name="shield" /></span> <IwIcon name="right" /></h2>
					<p>{{ member.bio || member.role }}</p>
					<div v-if="member.languages.length" class="lo-langs">
						<IwIcon name="globe" /> {{ member.languages.join(' · ') }}
					</div>
				</NuxtLink>
			</div>
			<section v-else class="lo-empty">
				<h2>{{ t('explore.emptyHosts') }}</h2>
				<p>{{ t('explore.emptyHelp') }}</p>
				<NuxtLink class="btn outline" :to="$path('/staff')">
					{{ t('explore.allHosts') }}
				</NuxtLink>
			</section>
		</template>
		<section class="lo-invite">
			<div><h2>{{ t('explore.wantHelp') }}</h2><p>{{ t('explore.matchIntro') }}</p></div>
			<NuxtLink :to="searchQuery ? `${$path('/companion')}?city=${encodeURIComponent(searchQuery)}#cp-form` : $path('/companion')" class="btn">
				{{ t('explore.ask') }} <IwIcon name="right" />
			</NuxtLink>
		</section>
		<p class="lo-join">
			{{ t('explore.invite') }} <NuxtLink :to="$path('/staff/apply')" class="link">
				{{ t('explore.join') }} <IwIcon name="right" />
			</NuxtLink>
		</p>
	</div>
</template>
