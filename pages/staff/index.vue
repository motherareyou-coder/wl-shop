<script setup lang="ts">
defineOptions({ name: 'StaffList' })
definePageMeta({ layout: 'travel', title: 'Service Team' })

// SEO
const route = useRoute()
const { domain } = useRuntimeConfig().public
// 人员卡片没有头像时用常驻城市的分类封面垫底：和页头的分类树一起等，否则服务端渲染时照片还没出来（水合不一致）
const [, { team, pending, error, refresh }] = await Promise.all([useGuideCategories(), useTravelTeam()])
useSEO({
	get noIndex() { return !team.value.some(person => person.name.trim() && person.bio.trim()) },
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
const activeCategory = ref('all')
const activeLanguage = ref('all')
const searchQuery = ref('')

// 类别选项：value 与后台 serviceTypes / specialties 的英文标签保持一致
const categoryOptions = [
	{ labelKey: 'tour.staffList.filterAll', value: 'all' },
	{ labelKey: 'tour.staffList.filterBusiness', value: 'Business Escort' },
	{ labelKey: 'tour.staffList.filterCulture', value: 'Cultural Guiding' },
	{ labelKey: 'tour.staffList.filterSpecial', value: 'Surprise Planning' },
	{ labelKey: 'tour.staffList.filterEtiquette', value: 'Business Etiquette' },
	{ labelKey: 'tour.staffList.filterMultilingual', value: 'multilingual' },
]
const categories = computed(() => categoryOptions.map(o => ({ key: o.value, label: t(o.labelKey) })))
const languages = computed(() => Array.from(new Set(team.value.flatMap(person => person.languages))).sort())

function includesTag(tags: string[] | undefined, tag: string) {
	return (tags || []).some(t => t.trim().toLowerCase() === tag.trim().toLowerCase())
}

const filteredStaff = computed(() => {
	const query = searchQuery.value.trim().toLowerCase()
	return team.value.filter((person) => {
		const { languages, serviceTypes, specialties, skills, cities, role, name, baseLocation } = person
		if (activeLanguage.value !== 'all' && !includesTag(languages, activeLanguage.value))
			return false
		if (activeCategory.value === 'multilingual') {
			if (languages.length < 2)
				return false
		}
		else if (activeCategory.value !== 'all' && !includesTag([...serviceTypes, ...specialties], activeCategory.value)) {
			return false
		}
		return !query || [name, role, baseLocation, ...specialties, ...cities, ...languages, ...skills, ...serviceTypes]
			.some(field => field.toLowerCase().includes(query))
	})
})

function reset() {
	activeCategory.value = activeLanguage.value = 'all'
	searchQuery.value = ''
}
</script>

<template>
	<div>
		<IwPageIntro :label="$t('iw.hosts.tab')" :title="$t('iw.people.title')" :accent="$t('iw.people.accent')" :lead="$t('iw.people.lead')" />
		<section class="iw-container directory" :aria-label="$t('iw.teamLink')">
			<p v-if="pending" role="status">
				{{ $t('iw.loadingTeam') }}
			</p>
			<IwNotice v-else-if="error" kind="error" :message="$t('iw.member.unable')" @retry="refresh()" />
			<template v-else-if="team.length">
				<IwChoices v-model="activeCategory" :items="categories" :label="$t('iw.people.specialty')" tabs />
				<div class="filters">
					<IwInput v-model="searchQuery" type="search" :label="$t('iw.people.search')" :placeholder="$t('iw.people.hint')" />
					<label class="iw-field">
						{{ $t('iw.people.language') }}
						<select v-model="activeLanguage" class="iw-input">
							<option value="all">{{ $t('tour.staffList.langAll') }}</option>
							<option v-for="lang in languages" :key="lang">{{ lang }}</option>
						</select>
					</label>
					<IwButton variant="link" @click="reset">
						{{ $t('iw.reset') }}
					</IwButton>
					<span v-if="filteredStaff.length" role="status">{{ $t('iw.people.count', { n: filteredStaff.length }) }}</span>
				</div>
				<div v-if="filteredStaff.length" class="iw-grid-cards">
					<IwStaffCard v-for="person in filteredStaff" :key="person.id" :item="person" book detailed heading="h2" />
				</div>
				<IwNotice v-else :message="$t('iw.people.empty')">
					<IwButton variant="link" @click="reset">
						{{ $t('iw.reset') }}
					</IwButton>
				</IwNotice>
			</template>
			<IwNotice v-else :message="$t('iw.noHosts')">
				<IwButton :to="$path('/companion')" variant="link" arrow>
					{{ $t('iw.hosts.tab') }}
				</IwButton>
			</IwNotice>
		</section>
		<IwTeamCta />
	</div>
</template>

<style scoped>
.directory { padding-block: var(--iw-padding) var(--iw-section); }
.filters { display: flex; align-items: end; gap: 12px 24px; flex-wrap: wrap; margin-block: var(--iw-padding); }
.filters .iw-field { min-width: min(100%, 180px); }
.filters .iw-field:first-child { flex: 1 1 260px; max-width: 410px; }
.filters span { color: var(--iw-muted); margin-left: auto; font-size: var(--iw-small); padding-block: 10px; }
.iw-grid-cards { row-gap: var(--iw-space-12); }
@media (max-width: 720px) {
	.filters { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
	.filters .iw-field:first-child, .filters span { grid-column: 1/-1; margin: 0; max-width: none; }
}
</style>
