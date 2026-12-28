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
	useAllTrips(),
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

const [cities, notes] = await Promise.all([useDestinations(), useTravelUpdates(picks.momentIds)])
const highlights = notes.filter(note => note.providerId === id && note.userId === detail.value.userId)
const gallery = detail.value.lifePhotos.filter(photo => photo !== detail.value.avatar && !highlights.some(note => note.images.includes(photo)))
const city = cities.find(item => item.name.toLowerCase() === detail.value.baseLocation.toLowerCase())
const relatedPlaces = city ? [city] : picks.destinations.slice(0, 2)
const interests = [...new Set([...detail.value.specialties, ...detail.value.skills, ...detail.value.serviceTypes])]
const story = picks.stories[0]
</script>

<template>
	<div class="itinerary lo-shell">
		<nav class="lo-crumb" :aria-label="$t('iw.breadcrumb')">
			<NuxtLink :to="$path('/staff')">
				{{ $t('explore.hosts') }}
			</NuxtLink>
			<template v-if="detail.baseLocation">
				<span>/</span><NuxtLink :to="`${$path('/staff')}?city=${encodeURIComponent(detail.baseLocation)}`">
					{{ detail.baseLocation }}
				</NuxtLink>
			</template>
			<span>/</span><span aria-current="page">{{ detail.name }}</span>
		</nav>
		<div class="lo-profile">
			<div class="lo-portrait">
				<IwPortrait :item="detail" bare eager />
				<span v-if="detail.baseLocation" class="lo-place"><IwIcon name="pin" /> {{ detail.baseLocation }}, {{ $t('explore.china') }}</span>
			</div>
			<div class="lo-info">
				<div class="eyebrow">
					{{ detail.baseLocation ? $t('explore.hostIn', { city: detail.baseLocation }) : $t('explore.hostTitle') }}
				</div>
				<h1>{{ $t('explore.hello') }} <em>{{ detail.name }}</em></h1>
				<p class="lo-bio">
					{{ detail.bio || detail.role }}
				</p>
				<ul class="lo-specs">
					<li v-if="detail.languages.length">
						<IwIcon name="globe" />{{ detail.languages.join(' · ') }}
					</li>
					<li v-if="interests.length">
						<IwIcon name="map" />{{ interests.join(' · ') }}
					</li>
					<li><IwIcon name="shield" />{{ $t('explore.checkedFull') }}</li>
				</ul>
				<div class="lo-actions">
					<NuxtLink class="btn" :to="`${$path('/companion')}?host=${id}#cp-form`">
						{{ $t('explore.dates') }} <IwIcon name="right" />
					</NuxtLink>
					<NuxtLink v-for="item in relatedPlaces" :key="item.id" class="link" :to="$path(destinationPath(item))">
						{{ $t('explore.exploreCity', { city: item.name }) }} <IwIcon name="right" />
					</NuxtLink>
				</div>
				<small>{{ $t('explore.dateInfo') }}</small>
			</div>
		</div>
		<IwMoments v-if="detail.userId" :id="detail.id" :key="id" :user-id="detail.userId" :name="detail.name" :city="detail.baseLocation" :highlights="highlights" />
		<section v-if="gallery.length" class="host-album">
			<h2>{{ $t('explore.photos') }}</h2>
			<div class="host-album__photos">
				<TripPhoto
					v-for="(src, i) in gallery" :key="src" :src="src"
					:alt="$t('iw.people.photo', { n: i + 1, name: detail.name })"
					sizes="(max-width: 720px) 84vw, 36vw"
				/>
			</div>
		</section>
		<section v-if="story" class="lo-trip">
			<NuxtLink class="lo-photo" :to="$path(`/case/${story.id}`)">
				<TripPhoto v-if="story.picUrl" :src="story.picUrl" :alt="story.title" />
			</NuxtLink>
			<div>
				<div class="eyebrow">
					{{ $t('explore.story') }} <template v-if="story.days">
						· {{ $t('explore.days', { n: story.days }) }}
					</template>
				</div>
				<h2>{{ story.title }}</h2>
				<p>{{ story.introduction }}</p>
				<div class="lo-actions">
					<NuxtLink :to="$path(`/case/${story.id}`)" class="btn">
						{{ $t('explore.readStory') }} <IwIcon name="right" />
					</NuxtLink>
				</div>
			</div>
		</section>
		<section class="lo-invite">
			<div><h2>{{ $t('explore.withHost') }}</h2><p>{{ $t('explore.tellUs') }}</p></div>
			<NuxtLink class="btn" :to="`${$path('/full')}?preferredProviderId=${id}`">
				{{ $t('explore.full') }} <IwIcon name="right" />
			</NuxtLink>
		</section>
	</div>
</template>

<style scoped>
.host-album { margin-top: var(--lo-space); }
.host-album__photos { display: grid; grid-auto-flow: column; grid-auto-columns: min(84vw, 420px); overflow-x: auto; gap: var(--iw-gutter); scroll-snap-type: x proximity; margin-top: var(--iw-space-5); }
.host-album__photos img { width: 100%; aspect-ratio: 3/2; object-fit: cover; border-radius: var(--iw-r-card); scroll-snap-align: start; }
</style>
