<script setup lang="ts">
defineOptions({ name: 'StaffDetail' })
definePageMeta({ layout: 'travel', title: 'Service Team' })

const route = useRoute()
const { domain } = useRuntimeConfig().public
// 非数字地址会落进 [id] 动态路由：直接 404
const id = parseRouteId(route.params.id)
if (id === null)
	failDetailPage(null, 'Staff not found', 'Failed to load profile')

// ===== 详情数据：member/service-provider 接口 =====
// 陪侍师资料是页面主体内容，必须服务端渲染（SEO 规范 §1.2），否则搜索引擎读到的是空页面
const { addViewCount, mapStaff } = useStaffApi()
// 头像缺失时用常驻城市的分类封面垫底：和页头的分类树一起等，否则服务端渲染时照片还没出来（水合不一致）
const [{ data: staffRaw, error: staffError }] = await Promise.all([
	useAPI<Record<string, unknown>>('member/service-provider/public-get', { params: { id } }),
	useGuideCategories(),
])

// 接口业务错误（成员不存在）或数据为空 → 真实 404；服务端故障 → 5xx，让搜索引擎稍后重试
if (staffError.value || !staffRaw.value)
	failDetailPage(staffError.value, 'Staff not found', 'Failed to load profile')
const detail = ref(mapStaff(staffRaw.value))
const picks = await useDiscovery({ providerId: id, limit: 4 })

// 面包屑：首页 > 服务团队 > [成员名]（label 预计算：回调内 $t 不可用）
const staffListLabel = $t('iw.teamLink')
const breadcrumbs = [
	{ label: staffListLabel, to: '/staff' },
	{ label: detail.value?.name || '' },
]
route.meta.breadcrumb = breadcrumbs

const seoTitle = computed(() => {
	const name = detail.value?.name
	if (!name)
		return 'Service Team'
	return detail.value?.role ? `${name} - ${detail.value.role}` : `${name} - Travel Companion`
})

useSEO({
	routeKey: 'staffDetail',
	noIndex: !canIndexTravel('staff', staffRaw.value),
	title: seoTitle.value,
	description: String(detail.value?.bio || '').slice(0, 160),
	image: detail.value?.avatar,
	type: 'profile',
	profile: {
		name: detail.value?.name || 'Service Team',
		jobTitle: detail.value?.role,
		description: String(detail.value?.bio || '').slice(0, 300),
		languages: detail.value?.languages,
		avatar: detail.value?.avatar,
	},
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Service Team', url: `${domain}/en/staff` },
		{ name: detail.value?.name || 'Profile', url: `${domain}${route.path}` },
	],
})

const { gtag } = useGtag()

onMounted(() => {
	// 浏览量 +1属于客户端行为，不参与服务端渲染
	addViewCount(id).catch(() => {})
	gtag('event', 'screen_view', { screen_name: 'staff-detail' })
})

const sections = computed(() => [
	{ label: 'languages', icon: 'globe', values: detail.value.languages },
	{ label: 'cities', icon: 'pin', values: detail.value.cities },
	{ label: 'focus', icon: 'spark', values: detail.value.specialties },
	{ label: 'skills', icon: 'compass', values: detail.value.skills },
	{ label: 'services', icon: 'route', values: detail.value.serviceTypes },
] as const)
const stats = computed(() => [
	{ label: 'years', value: detail.value.years },
	{ label: 'orders', value: detail.value.orders },
	{ label: 'rating', value: detail.value.rating },
].filter(item => item.value > 0))
</script>

<template>
	<div>
		<IwBreadcrumb :items="breadcrumbs" />
		<div class="iw-container profile">
			<header class="iw-grid">
				<div class="iw-photo">
					<IwPortrait :item="detail" eager />
				</div>
				<div class="identity">
					<p class="iw-label">
						{{ detail.baseLocation ? $t('iw.people.based', { city: detail.baseLocation }) : $t('iw.hosts.tab') }}
					</p>
					<h1 class="iw-display">
						{{ detail.name }}
					</h1>
					<p class="iw-lead">
						{{ detail.role }}
					</p>
					<p v-if="detail.languages.length" class="languages">
						<IwIcon name="globe" /> {{ detail.languages.join(' · ') }}
					</p>
					<div class="actions">
						<IwButton :to="`${$path('/companion')}?host=${id}#cp-form`" arrow>
							{{ $t('iw.people.book') }}
						</IwButton>
						<IwButton variant="outline" :to="`${$path('/full')}?preferredProviderId=${id}`">
							{{ $t('iw.fullAction') }}
						</IwButton>
					</div>
					<small>{{ $t('iw.enquiry.availability') }}</small>
				</div>
			</header>
			<div class="iw-grid info">
				<section>
					<h2 class="iw-heading">
						{{ $t('iw.people.about', { name: detail.name }) }}
					</h2>
					<p v-if="detail.bio">
						{{ detail.bio }}
					</p>
					<dl v-if="stats.length" class="stats">
						<div v-for="stat in stats" :key="stat.label">
							<dt>{{ $t(`iw.people.${stat.label}`) }}</dt>
							<dd>{{ stat.value }}</dd>
						</div>
					</dl>
				</section>
				<dl class="facts">
					<template v-for="row in sections" :key="row.label">
						<div v-if="row.values.length">
							<dt><IwIcon :name="row.icon" /> {{ $t(`iw.people.${row.label}`) }}</dt>
							<dd>{{ row.values.join(' · ') }}</dd>
						</div>
					</template>
				</dl>
			</div>
		</div>
		<IwMoments v-if="detail.userId" :id="detail.id" :key="id" :user-id="detail.userId" :name="detail.name" />
		<IwTravelStories :items="picks.stories" />
		<IwTeamCta />
	</div>
</template>

<style scoped>
.profile { padding-bottom: var(--iw-section); overflow-wrap: anywhere; }
header.iw-grid { align-items: center; border-radius: var(--iw-r-cover); overflow: hidden; background: var(--iw-mist); }
header .iw-photo { grid-column: span 5; border-radius: 0; height: 100%; aspect-ratio: 5/4; min-height: 0; }
.identity { grid-column: span 7; padding: var(--iw-padding); }
h1.iw-display { font-size: min(var(--iw-display), 3.625rem); margin-block: 12px; }
.languages, .actions, dt { display: flex; gap: 10px; align-items: center; }
.languages { margin-top: 16px; }
.actions { flex-wrap: wrap; margin: 26px 0 10px; }
small, dd, .info p { color: var(--iw-muted); }
.info { margin-top: calc(var(--iw-section) * .75); }
.info section { grid-column: span 6; }
.info p { margin-top: 20px; white-space: pre-line; }
dl, dd { margin: 0; }
.facts { grid-column: 8 / -1; }
.facts div { padding: 18px 0; border-top: 1px solid var(--iw-border); }
.facts dt { font-weight: var(--iw-bold); color: var(--iw-brand); }
.facts dd { margin-top: 6px; }
.stats { display: flex; flex-wrap: wrap; margin-top: 24px; gap: var(--iw-gutter); }
.stats div { display: flex; flex-direction: column-reverse; font-size: var(--iw-small); }
.stats dd { color: var(--iw-brand); font: italic 400 2.5rem/1.2 var(--iw-serif); }
@media (max-width: 1024px) {
	.info section, .facts { grid-column: 1 / -1; }
}
@media (max-width: 720px) {
	header.iw-grid { gap: 0; }
	header .iw-photo, .identity { grid-column: 1 / -1; }
	header .iw-photo { height: auto; aspect-ratio: 3/2; }
	.actions .iw-action { width: 100%; }
}
</style>
