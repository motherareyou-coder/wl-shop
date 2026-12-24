<script setup lang="ts">
defineOptions({ name: 'AppTourCompanion' })

// 服务起价：美元估算，数值在后台「页面文案 → 服务起价」里改
const packages = [
	{ key: 'trip', url: $path('/custom'), icon: 'map', action: 'iw.tours.action', price: 'iw.price.trip' },
	{ key: 'assistant', url: $path('/companion'), icon: 'family', action: 'iw.hosts.action', price: 'iw.price.host' },
	{ key: 'full', url: $path('/full'), icon: 'spark', action: 'iw.fullAction', price: 'iw.price.full' },
] as const
const { t } = useI18n()
const options = computed(() => packages.filter(item => t(`iw.${item.key}`)))
const active = ref(0)
const plan = computed(() => options.value[active.value])
</script>

<template>
	<div>
		<IwSection v-if="plan" :title="$t('iw.choose')" :intro="$t('iw.chooseIntro')" tone="mist">
			<div class="iw-grid split">
				<div class="plans" role="group" :aria-label="$t('iw.choose')">
					<button v-for="(item, i) in options" :key="item.key" type="button" class="iw-choice" :aria-pressed="active === i" @click="active = i">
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
.split > * { grid-column: span 6; }
.plans { display: grid; gap: 12px; }
.plans .iw-choice { display: flex; align-items: center; border-radius: var(--iw-r-card); }
.plans small, .steps small { display: block; margin-top: 6px; }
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
