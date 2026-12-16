<script setup lang="ts">
defineOptions({ name: 'StaffList' })
definePageMeta({ layout: 'travel', title: 'Service Team' })

// SEO
const route = useRoute()
const { domain } = useRuntimeConfig().public
useSEO({
	routeKey: 'staffList',
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Service Team', url: `${domain}${route.path}` },
	],
})

// 埋点
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'staff-list' })

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}

// ===== 数据源：member/service-provider 公开列表 =====
// 团队列表是页面主体内容，必须服务端渲染（SEO 规范 §1.2），否则搜索引擎读到的是空列表
const { mapStaff } = useStaffApi()
const { data: staffPage, error: staffError } = await useAPI<any>(
	'member/service-provider/public-page',
	{ params: { pageNo: 1, pageSize: 50 } },
)
// 接口异常：空态
const staffList = ref<any[]>(
	staffError.value ? [] : ((staffPage.value?.list || []) as any[]).map(mapStaff).map((s: any) => ({ ...s, reviews: [] })),
)

// ===== 筛选状态（本地筛选，数据已含全量字段） =====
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

// 语言选项：value 与后台 languages 的英文标签保持一致
const languageOptions = [
	{ labelKey: 'tour.staffList.langAll', value: 'all' },
	{ label: 'Chinese', value: 'Chinese' },
	{ label: 'English', value: 'English' },
	{ label: 'Japanese', value: 'Japanese' },
	{ label: 'Korean', value: 'Korean' },
]

function includesTag(tags: string[] | undefined, tag: string) {
	return (tags || []).some(t => t.trim().toLowerCase() === tag.trim().toLowerCase())
}

const filteredStaff = computed<any[]>(() => {
	let list = staffList.value

	if (activeCategory.value === 'multilingual') {
		list = list.filter(s => (s.languages || []).length > 1)
	}
	else if (activeCategory.value !== 'all') {
		list = list.filter(s =>
			includesTag(s.serviceTypes, activeCategory.value)
			|| includesTag(s.specialties, activeCategory.value),
		)
	}

	if (activeLanguage.value !== 'all') {
		list = list.filter(s => includesTag(s.languages, activeLanguage.value))
	}

	if (searchQuery.value) {
		const q = searchQuery.value.toLowerCase()
		list = list.filter(s =>
			s.name.toLowerCase().includes(q)
			|| (s.role || '').toLowerCase().includes(q)
			|| (s.specialties || []).some((sp: string) => sp.toLowerCase().includes(q))
			|| (s.cities || []).some((c: string) => c.toLowerCase().includes(q))
			|| (s.skills || []).some((sk: string) => sk.toLowerCase().includes(q)),
		)
	}

	return list
})

// ===== 数据徽章：只统计后台资料里真实存在的数字，没有评分数据就不展示评分徽标 =====
const ratedStaff = computed(() => staffList.value.filter(s => s.rating > 0))
const avgRating = computed(() => {
	if (!ratedStaff.value.length)
		return ''
	const sum = ratedStaff.value.reduce((acc, s) => acc + s.rating, 0)
	return (sum / ratedStaff.value.length).toFixed(1)
})
const totalOrders = computed(() => staffList.value.reduce((acc, s) => acc + (s.orders || 0), 0))
const avgYears = computed(() => {
	if (!staffList.value.length)
		return 0
	const sum = staffList.value.reduce((acc, s) => acc + (s.years || 0), 0)
	return Math.round(sum / staffList.value.length)
})

const heroBadges = computed(() => [
	...(avgRating.value ? [{ num: avgRating.value, labelKey: 'tour.staffList.badgeRating' }] : []),
	{ num: `${totalOrders.value}`, labelKey: 'tour.staffList.badgeOrders' },
	{ num: `${avgYears.value}`, labelKey: 'tour.staffList.badgeYears' },
])

// ===== 团队实力 =====
const strengths = [
	{
		num: '01',
		titleKey: 'tour.staffList.strength1Title',
		itemKeys: ['tour.staffList.strength1Item1', 'tour.staffList.strength1Item2', 'tour.staffList.strength1Item3', 'tour.staffList.strength1Item4'],
	},
	{
		num: '02',
		titleKey: 'tour.staffList.strength2Title',
		itemKeys: ['tour.staffList.strength2Item1', 'tour.staffList.strength2Item2', 'tour.staffList.strength2Item3', 'tour.staffList.strength2Item4'],
	},
	{
		num: '03',
		titleKey: 'tour.staffList.strength3Title',
		itemKeys: ['tour.staffList.strength3Item1', 'tour.staffList.strength3Item2', 'tour.staffList.strength3Item3', 'tour.staffList.strength3Item4'],
	},
	{
		num: '04',
		titleKey: 'tour.staffList.strength4Title',
		itemKeys: ['tour.staffList.strength4Item1', 'tour.staffList.strength4Item2', 'tour.staffList.strength4Item3', 'tour.staffList.strength4Item4'],
	},
]
</script>

<template>
	<div class="staff-list-page">
		<!-- ① Hero + 团队理念 -->
		<section class="staff-list-hero">
			<div class="staff-list-hero__bg"></div>
			<div class="staff-list-hero__inner">
				<h1 class="staff-list-hero__title">
					{{ tr('tour.staffList.heroTitle', '专属服务团队') }}
				</h1>
				<p class="staff-list-hero__subtitle">
					{{ tr('tour.staffList.heroSub', '每一位陪伴师都经过严格筛选与专业培训') }}
				</p>
				<div class="staff-list-hero__badges">
					<span
						v-for="badge in heroBadges"
						:key="badge.label"
						class="staff-list-hero__badge"
					>
						<strong>{{ badge.num }}</strong> {{ tr(badge.labelKey, '') }}
					</span>
				</div>
				<div class="staff-list-hero__philosophy">
					<p class="staff-list-hero__philosophy-text">
						{{ tr('tour.staffList.philosophy', '我们相信，好的旅行体验离不开好的人。每一位陪伴师都经过5轮筛选+持续培训，只为给您最专业的旅行陪伴。') }}
					</p>
				</div>
			</div>
		</section>

		<!-- ② 多维筛选 + 搜索 -->
		<section class="staff-list-filter">
			<div class="staff-list-filter__inner">
				<div class="staff-list-filter__row">
					<span class="staff-list-filter__label">{{ tr('tour.staffList.categoryLabel', 'Category') }}</span>
					<div class="staff-list-filter__tags">
						<button
							v-for="cat in categoryOptions"
							:key="cat.value"
							class="staff-list-filter__tag"
							:class="{ 'staff-list-filter__tag--active': activeCategory === cat.value }"
							@click="activeCategory = cat.value"
						>
							{{ tr(cat.labelKey, cat.value) }}
						</button>
					</div>
				</div>
				<div class="staff-list-filter__row">
					<span class="staff-list-filter__label">{{ tr('tour.staffList.languageLabel', 'Language') }}</span>
					<div class="staff-list-filter__tags">
						<button
							v-for="lang in languageOptions"
							:key="lang.value"
							class="staff-list-filter__tag"
							:class="{ 'staff-list-filter__tag--active': activeLanguage === lang.value }"
							@click="activeLanguage = lang.value"
						>
							{{ lang.labelKey ? tr(lang.labelKey, lang.value) : lang.label }}
						</button>
					</div>
					<div class="staff-list-filter__search">
						<Icon name="icon:search" class="staff-list-filter__search-icon" />
						<input
							v-model="searchQuery"
							class="staff-list-filter__search-input"
							:placeholder="tr('tour.staffList.searchPlaceholder', 'Search name / skill / city')"
						>
					</div>
				</div>
				<p class="staff-list-filter__count">
					{{ $t('tour.staffList.resultCount', { n: filteredStaff.length }) }}
				</p>
			</div>
		</section>

		<!-- ③ 团队成员丰富卡片 -->
		<section class="staff-list-grid-section">
			<div class="staff-list-grid-section__inner">
				<!-- 列表区标题：视觉隐藏，保证标题层级 h1 → h2 → h3 不跳级 -->
				<h2 class="sr-only">
					{{ tr('tour.staffList.gridHeading', 'Meet the Team') }}
				</h2>
				<div v-if="filteredStaff.length === 0" class="staff-list-grid-section__empty">
					<div class="staff-list-grid-section__empty-icon">
						<Icon name="icon:user" />
					</div>
					<p class="staff-list-grid-section__empty-text">
						{{ tr('tour.staffList.empty', '没有找到符合条件的陪伴师，试试调整筛选条件吧') }}
					</p>
				</div>
				<div v-else class="staff-list-grid">
					<!-- 整卡可点进详情（预约按钮阻止冒泡独立跳转） -->
					<NuxtLink
						v-for="staff in filteredStaff"
						:key="staff.id"
						class="staff-card"
						:to="$path(`/staff/${staff.id}`)"
					>
						<!-- 头部：头像 + 评分（评分来自后台资料，没有评分数据时不展示） -->
						<div class="staff-card__top">
							<div class="staff-card__avatar">
								<img v-if="staff.avatar" :src="staff.avatar" :alt="staff.name" loading="lazy" referrerpolicy="no-referrer">
								<span v-else class="staff-card__avatar-letter">{{ staff.name.slice(0, 1) }}</span>
							</div>
							<span v-if="staff.rating" class="staff-card__rating-badge">★ {{ staff.rating }}</span>
						</div>
						<!-- 主体 -->
						<div class="staff-card__body">
							<h3 class="staff-card__name">
								{{ staff.name }}
							</h3>
							<p class="staff-card__role">
								{{ $t('tour.staffList.yearsOfExp', { n: staff.years }) }} · {{ staff.cities[0] }}
							</p>
							<div class="staff-card__meta">
								<template v-if="staff.rating">
									<span class="staff-card__meta-stars">★★★★★</span>
									<span class="staff-card__meta-rating">{{ staff.rating }}</span>
									<span class="staff-card__meta-dot">·</span>
								</template>
								<span class="staff-card__meta-orders">{{ $t('tour.staffDetail.ordersCount', { n: staff.orders }) }}</span>
							</div>
							<!-- 技能标签 -->
							<div class="staff-card__skills">
								<span
									v-for="skill in staff.skills"
									:key="skill"
									class="staff-card__skill"
								>{{ skill }}</span>
							</div>
							<!-- 擅长目的地 -->
							<div class="staff-card__info-row">
								<span class="staff-card__info-row-icon">📍</span>
								<span class="staff-card__info-row-label">{{ tr('tour.staffList.citiesLabel', 'Cities') }}</span>
								<span class="staff-card__info-row-value">{{ staff.cities.join(', ') }}</span>
							</div>
							<!-- 语言能力 -->
							<div class="staff-card__info-row">
								<span class="staff-card__info-row-icon">🗣️</span>
								<span class="staff-card__info-row-label">{{ tr('tour.staffList.languagesLabel', 'Languages') }}</span>
								<span class="staff-card__info-row-value">{{ staff.languages.join(', ') }}</span>
							</div>
							<!-- bio 摘要 -->
							<p class="staff-card__bio">
								{{ staff.bio }}
							</p>
							<!-- 最新客户评价 -->
							<div v-if="staff.reviews?.length" class="staff-card__review">
								<p class="staff-card__review-text">
									"{{ staff.reviews[0].text }}"
								</p>
							</div>
							<!-- 底部操作 -->
							<div class="staff-card__footer">
								<span class="staff-card__link">
									{{ tr('tour.staffList.viewProfile', '查看完整资料') }} →
								</span>
								<NuxtLink class="staff-card__btn" :to="$path('/companion')" @click.stop>
									{{ tr('tour.staffList.book', '预约') }}
								</NuxtLink>
							</div>
						</div>
					</NuxtLink>
				</div>
			</div>
		</section>

		<!-- ④ 团队实力展示 -->
		<section class="staff-list-strength">
			<div class="staff-list-strength__inner">
				<h2 class="staff-list-strength__heading">
					{{ tr('tour.staffList.strengthHeading', '为什么值得托付') }}
				</h2>
				<p class="staff-list-strength__subheading">
					{{ tr('tour.staffList.strengthSub', '从筛选到培训，从评价到淘汰，每一个环节都用心打磨') }}
				</p>
				<div class="staff-list-strength__grid">
					<div
						v-for="item in strengths"
						:key="item.num"
						class="staff-list-strength__item"
					>
						<div class="staff-list-strength__item-num">
							{{ item.num }}
						</div>
						<h3 class="staff-list-strength__item-title">
							{{ tr(item.titleKey, '') }}
						</h3>
						<ul class="staff-list-strength__item-list">
							<li v-for="sub in item.itemKeys" :key="sub">
								{{ tr(sub, '') }}
							</li>
						</ul>
					</div>
				</div>
			</div>
		</section>

		<!-- ⑤ 底部 CTA -->
		<section class="staff-list-cta">
			<div class="staff-list-cta__inner">
				<h2 class="staff-list-cta__title">
					{{ tr('tour.staffList.ctaTitle', '选择您的专属陪伴师') }}
				</h2>
				<p class="staff-list-cta__desc">
					{{ tr('tour.staffList.ctaDesc', '提交需求，我们将在24小时内为您匹配最合适的陪伴师，开启一段贴心专业的旅程') }}
				</p>
				<div class="staff-list-cta__btns">
					<NuxtLink class="staff-list-cta__btn" :to="$path('/companion')">
						{{ tr('tour.staffList.ctaBtn', '立即预约咨询') }} →
					</NuxtLink>
					<NuxtLink class="staff-list-cta__btn staff-list-cta__btn--ghost" :to="$path('/full')">
						{{ tr('tour.ctaNav.full', '全套尊享定制') }} →
					</NuxtLink>
				</div>
			</div>
		</section>
	</div>
</template>

<style lang="scss" scoped>
@import url('./staff-list.scss');
</style>
