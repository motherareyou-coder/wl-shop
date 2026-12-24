<script setup lang="ts">
defineOptions({ name: 'AppTourCompanion' })

// 人员卡片没有头像时用常驻城市的分类封面垫底，所以要和页头的分类树一起等：
// 不等的话服务端渲染首页时那次请求可能还没回来，卡片先只渲染姓名缩写，浏览器接管后再补出照片，水合就不一致
const [, staffList] = await Promise.all([useGuideCategories(), useStaffList({ pageNo: 1, pageSize: 8 }, 'home')])
const staff = staffList.slice(0, 4)
const services = [
	{ key: 'anniversary', icon: 'heart' },
	{ key: 'work', icon: 'case' },
	{ key: 'guides', icon: 'temple' },
	{ key: 'experience', icon: 'spark' },
] as const
// 服务起价：美元估算，数值在后台「页面文案 → 服务起价」里改
const packages = [
	{ key: 'trip', url: $path('/custom'), icon: 'map', action: 'iw.tours.action', price: 'iw.price.trip' },
	{ key: 'assistant', url: $path('/companion'), icon: 'family', action: 'iw.hosts.action', price: 'iw.price.homeHost' },
	{ key: 'full', url: $path('/full'), icon: 'spark', action: 'iw.fullAction', price: 'iw.price.homeFull' },
] as const
const selected = ref<string>(services[0].key)
const scenario = computed(() => Math.max(0, services.findIndex(item => item.key === selected.value)) + 1)
const active = ref(0)
const plan = computed(() => packages[active.value])
</script>

<template>
	<div>
		<section class="iw-section hosts">
			<div class="iw-container iw-grid split">
				<div class="iw-panel example">
					<header>
						<IwIcon class="example__icon" name="chat" />
						<div>
							<strong>{{ $t('iw.match') }}</strong>
							<small>{{ $t('iw.example') }}</small>
						</div>
					</header>
					<div class="bubbles" aria-live="polite">
						<div v-for="i in 4" :key="i" :class="{ guest: i < 3 }">
							{{ $t(`tour.companion.chat.s${scenario}m${i}`) }}
						</div>
					</div>
					<div class="scenarios" role="group" :aria-label="$t('iw.example')">
						<button
							v-for="(item, i) in services" :key="item.key" type="button"
							class="iw-choice" :aria-pressed="scenario === i + 1" @click="selected = item.key"
						>
							{{ $t(`iw.${item.key}`) }}
						</button>
					</div>
				</div>
				<div class="intro">
					<p class="iw-label">
						{{ $t('iw.hosts.tab') }}
					</p>
					<h2 class="iw-heading">
						{{ $t('iw.hostHeading') }}
					</h2>
					<p>{{ $t('iw.hostIntro') }}</p>
					<IwOptions v-model="selected" :items="services" :label="$t('iw.hosts.tab')" />
					<IwButton :to="$path('/companion')" arrow>
						{{ $t('iw.hosts.action') }}
					</IwButton>
				</div>
			</div>
		</section>
		<IwSection :title="$t('iw.staff')" :intro="$t('iw.staffIntro')" :to="$path('/staff')" :action="$t('tour.nav.team')">
			<IwRail v-if="staff.length" :label="$t('iw.staff')">
				<IwStaffCard v-for="member in staff" :key="member.id" :item="member" />
			</IwRail>
			<IwButton v-else :to="$path('/companion')" variant="outline" arrow>
				{{ $t('iw.hosts.action') }}
			</IwButton>
		</IwSection>
		<IwSection :title="$t('iw.choose')" :intro="$t('iw.chooseIntro')" tone="mist">
			<div class="iw-grid split">
				<div class="plans" role="group" :aria-label="$t('iw.choose')">
					<button v-for="(item, i) in packages" :key="item.key" type="button" class="iw-choice" :aria-pressed="active === i" @click="active = i">
						<IwIcon :name="item.icon" />
						<span>
							<strong>{{ $t(`iw.${item.key}`) }}</strong>
							<small>{{ $t(`iw.${item.key}Text`) }}</small>
							<small class="price">{{ $t(item.price) }}</small>
						</span>
						<span class="radio"></span>
					</button>
				</div>
				<div class="iw-panel steps" aria-live="polite">
					<ol role="list">
						<li v-for="i in 4" :key="i">
							<span aria-hidden="true">0{{ i }}</span>
							<strong>{{ $t(`tour.companion.packages.steps.${plan.key}.step${i}Title`) }}</strong>
							<small>{{ $t(`tour.companion.packages.steps.${plan.key}.step${i}Desc`) }}</small>
						</li>
					</ol>
					<IwButton :to="plan.url" arrow>
						{{ $t(plan.action) }}
					</IwButton>
				</div>
			</div>
		</IwSection>
	</div>
</template>

<style scoped>
.hosts { background: var(--iw-sand); }
.split { align-items: center; }
.split > * { grid-column: span 6; }
.intro { padding-left: 7%; }
.intro p { margin: 12px 0 24px; max-width: 50ch; }
.intro .iw-label { margin: 0 0 14px; }
.iw-action { margin-top: 24px; }
.example { padding: var(--iw-space-6); }
header { display: flex; align-items: center; gap: 12px; padding-bottom: 16px; border-bottom: 1px solid var(--iw-border); }
.example .example__icon { width: var(--iw-target); height: var(--iw-target); padding: 10px; background: var(--iw-brand); color: var(--iw-paper); border-radius: 50%; }
small { display: block; font: var(--iw-regular) var(--iw-small)/1.55 var(--iw-sans); margin-top: 4px; color: var(--iw-muted); }
.bubbles, .plans { display: grid; gap: 14px; }
.bubbles { padding: 20px 0; }
.bubbles div { max-width: 88%; justify-self: start; background: var(--iw-mist); font-size: var(--iw-small); padding: 10px 14px; border-radius: 14px 14px 14px 3px; }
.bubbles .guest { justify-self: end; background: var(--iw-brand); color: var(--iw-surface); border-radius: 14px 14px 3px; }
.scenarios { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.scenarios .iw-choice { border-radius: var(--iw-r-pill); }
.plans { padding-right: 7%; }
.plans button { width: 100%; justify-content: start; padding: var(--iw-space-6); text-align: left; gap: 18px; }
.plans svg { color: var(--iw-brand); width: 24px; height: 24px; }
.plans strong { display: block; font-size: 1.0625rem; font-weight: var(--iw-bold); }
.plans .price { color: var(--iw-ink); font-weight: var(--iw-bold); }
.radio { width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--iw-control-border); flex: none; margin-left: auto; }
[aria-pressed=true] .radio { background: var(--iw-brand); border: 4px solid var(--iw-surface); outline: 1px solid var(--iw-brand); }
.steps ol { display: grid; gap: 19px; }
.steps li { display: grid; grid-template-columns: 2rem minmax(0, 1fr); }
.steps li > span { grid-row: span 2; font: var(--iw-bold) var(--iw-small)/1.55 var(--iw-sans); color: var(--iw-brand); font-variant-numeric: tabular-nums; }
.steps strong { font-size: var(--iw-body); line-height: 1.35; font-weight: var(--iw-bold); }
.steps .iw-action { width: 100%; }
@media (max-width: 1024px) {
	.intro, .plans { padding: 0; }
	.example, .plans button { padding: 16px; }
	.scenarios button { font-size: var(--iw-caption); padding: 8px; }
}
@media (max-width: 720px) {
	.split { row-gap: 24px; }
	.split > * { grid-column: 1/-1; }
	.intro { grid-row: 1; }
	.plans small { font-size: .8125rem; }
}
</style>
