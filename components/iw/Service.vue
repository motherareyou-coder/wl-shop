<script setup lang="ts">
defineOptions({ name: 'IwService' })
const props = defineProps<{ full?: boolean }>()
const destination = defineModel<string>('destination', { default: '' })
const { t } = useI18n()
const route = useRoute()
const enquiry = ref<{ focusForm: () => Promise<void> }>()
function focusForm() {
	return enquiry.value?.focusForm()
}
defineExpose({ focusForm })
// 人员卡片没有头像时用常驻城市的分类封面垫底：和页头的分类树一起等，否则服务端渲染时照片可能还没出来（水合不一致）
const [, { team, error, pending, refresh }] = await Promise.all([useGuideCategories(), useTravelTeam()])
const host = computed(() => team.value.find(person => String(person.id) === (route.query.preferredProviderId || route.query.host)))
const source = useTripSource()
if (source.value.destinationId && !source.value.preOrderId && !destination.value) {
	const places = await useDestinations()
	destination.value = places.find(place => place.id === source.value.destinationId)?.name || ''
}
const services = ref<string[]>([])
const activity = ref('')
const primary = ref<HTMLElement>()
const showShortcut = ref(false)
// 主入口离开屏幕后，手机保留快捷入口，随内容区结束在表单上方。
onMounted(() => {
	const observer = new IntersectionObserver(([entry]) => {
		showShortcut.value = !entry.isIntersecting && entry.boundingClientRect.top < 0
	})
	observer.observe(primary.value!)
	onBeforeUnmount(() => observer.disconnect())
})
const anchor = props.full ? 'full-form' : 'cp-form'
const kind = props.full ? 'full' : 'host'
// 头图来自后台轮播图（陪同页、全套服务页各一个位置），说明文字来自后台文件表；没有配置时不显示图片
const hero = await usePageHero(props.full ? BANNER_POSITION.FULL_HERO : BANNER_POSITION.COMPANION_HERO)
const heroMeta = await useFileMetaMap([hero])
const ideas = [
	{ key: 'culture', label: 'guides', icon: 'temple' },
	{ key: 'business', label: 'work', icon: 'case' },
	{ key: 'romance', label: 'anniversary', icon: 'heart' },
	{ key: 'special', label: 'experience', icon: 'camera' },
] as const
const steps = props.full ? 'full' : 'step'
const questions = computed(() => Array.from({ length: props.full ? 4 : 5 }, (_, i) => ({
	q: t(`iw.service.${kind}Faq[${i}].q`),
	a: t(`iw.service.${kind}Faq[${i}].a`),
})).filter(row => row.q && row.a))

function choose(idea: typeof ideas[number]) {
	if (props.full) {
		const value = t(`travel.companion.services.${idea.key}.name`)
		if (value && !services.value.includes(value))
			services.value.push(value)
	}
	else {
		activity.value = t(`iw.${idea.label}`)
	}
	focusForm()
}
</script>

<template>
	<div class="service">
		<IwPageIntro
			:label="$t(`iw.service.${kind}Label`)" :title="$t(`iw.service.${kind}Title`)"
			:accent="$t(`iw.service.${kind}Accent`)" :lead="$t(`iw.service.${kind}Lead`)" :photo="hero" :alt="heroMeta[hero]?.alt || ''"
		>
			<div ref="primary" class="actions">
				<IwButton :to="`#${anchor}`" arrow>
					{{ $t(full ? 'iw.enquiry.both' : 'iw.enquiry.host') }}
				</IwButton>
				<IwButton :to="full ? '#destinations' : '#cp-staff'" variant="link">
					{{ $t(full ? 'iw.startCity' : 'iw.teamLink') }}
				</IwButton>
			</div>
			<!-- 服务起价：美元估算，数值在后台「页面文案 → 服务起价」里改 -->
			<p v-if="$t(full ? 'iw.price.full' : 'iw.price.host')" class="start">
				<strong>{{ $t(full ? 'iw.price.full' : 'iw.price.host') }}</strong>
				<span>{{ $t('iw.price.note') }}</span>
			</p>
		</IwPageIntro>
		<div class="explore">
			<slot></slot>
			<IwSection id="cp-scenes" :tone="full ? 'mist' : 'paper'" :title="$t('iw.service.scenes')" :intro="$t('iw.service.scenesLead')">
				<div class="iw-grid-cards">
					<button v-for="idea in ideas" :key="idea.key" class="scene" type="button" @click="choose(idea)">
						<IwIcon :name="idea.icon" />
						<span class="iw-title">{{ $t(`iw.${idea.label}`) }}</span>
						<span>{{ $t(`iw.service.${idea.key}`) }}</span>
						<span class="scene__price">{{ $t(`iw.price.${idea.label}`) }}</span>
						<span class="iw-link">{{ $t('iw.service.sceneAction') }} <IwIcon name="right" /></span>
					</button>
				</div>
			</IwSection>
			<IwSection id="cp-staff" :tone="full ? 'paper' : 'mist'" :title="$t('iw.staff')" :intro="$t('iw.staffIntro')" :to="$path('/staff')" :action="$t('iw.teamLink')">
				<p v-if="pending" role="status">
					{{ $t('iw.loadingTeam') }}
				</p>
				<IwNotice v-else-if="error" kind="error" :message="$t('iw.member.unable')" @retry="refresh()" />
				<IwRail v-else-if="team.length" :label="$t('iw.staff')">
					<IwStaffCard v-for="person in team.slice(0, 4)" :key="person.id" :item="person" :book="!full" />
				</IwRail>
				<IwNotice v-else :message="$t('iw.noHosts')" />
			</IwSection>
			<IwSection id="cp-flow" :title="$t(`iw.service.${kind}Steps`)" :tone="full ? 'mist' : 'paper'">
				<ol class="iw-grid-cards">
					<li v-for="n in 4" :key="n">
						<span aria-hidden="true">0{{ n }}</span>
						<h3 class="iw-title">
							{{ $t(`iw.service.${steps}${n}`) }}
						</h3>
						<p>{{ $t(`iw.service.${steps}${n}Text`) }}</p>
					</li>
				</ol>
			</IwSection>
			<slot name="routes"></slot>
			<div class="shortcut" :class="{ visible: showShortcut }">
				<span>{{ $t(full ? 'iw.price.full' : 'iw.price.host') }}</span>
				<IwButton :to="`#${anchor}`" arrow>
					{{ $t(full ? 'iw.enquiry.both' : 'iw.enquiry.host') }}
				</IwButton>
			</div>
		</div>
		<IwEnquiryForm ref="enquiry" v-model:activity="activity" v-model:destination="destination" v-model:services="services" :full="full" :host="host?.name" :providers="team">
			<div class="cross">
				<h3 class="iw-title">
					{{ $t(`iw.service.${kind}Cross`) }}
				</h3>
				<IwButton :to="$path(full ? '/companion' : '/full')" variant="link" arrow>
					{{ $t(full ? 'iw.hosts.action' : 'iw.fullAction') }}
				</IwButton>
				<IwButton v-if="full" :to="$path('/custom')" variant="link" arrow>
					{{ $t('iw.trip') }}
				</IwButton>
			</div>
		</IwEnquiryForm>
		<IwFaq v-if="questions.length" id="cp-faq" :questions="questions" />
		<div class="iw-container foot">
			<IwButton :to="`#${anchor}`" arrow>
				{{ $t(full ? 'iw.enquiry.both' : 'iw.enquiry.host') }}
			</IwButton>
		</div>
	</div>
</template>

<style scoped>
.shortcut { display: none; }
.service :deep(section[id]) { scroll-margin-top: var(--iw-bar); }
.actions, .foot { display: flex; gap: 8px 24px; align-items: center; flex-wrap: wrap; margin-top: 24px; }
.start { margin: 14px 0 0; color: var(--iw-muted); font-size: var(--iw-small); }
.start strong { margin-right: 8px; color: var(--iw-ink); font-weight: var(--iw-bold); }
.foot { margin: 0 auto; padding-block: 32px; justify-content: center; }
.scene { display: flex; align-items: start; flex-direction: column; justify-content: start; padding: 20px 0 0; gap: 12px; background: none; text-align: left; font: inherit; color: var(--iw-muted); cursor: pointer; border: 0; border-top: 1px solid var(--iw-control-border); }
.scene > .ic { color: var(--iw-brand); width: 34px; height: 34px; margin: 4px 0 8px; }
.scene .iw-title { color: var(--iw-ink); }
.scene__price { color: var(--iw-ink); font-weight: var(--iw-bold); }
.scene .iw-link { margin-top: auto; }
.scene .iw-link .ic { transition: transform var(--iw-fast) var(--iw-ease); }
.scene:hover { border-color: var(--iw-brand); }
.scene:hover .iw-link .ic { transform: translateX(5px); }
ol { list-style: none; margin: 0; padding: 0; }
li > span { font: italic 400 2.5rem/1 var(--iw-serif); color: var(--iw-brand); }
li .iw-title { margin: 16px 0 8px; }
li p { margin: 0; color: var(--iw-muted); }
.cross { margin-top: 28px; border-top: 1px solid var(--iw-control-border); padding-top: 24px; display: flex; flex-direction: column; align-items: start; }
@media (max-width: 720px) {
	/* 快捷条两行：起价在上，按钮在下（并排放时按钮文字会折成两行） */
	.shortcut { display: flex; visibility: hidden; flex-direction: column; align-items: center; gap: 6px; position: sticky; z-index: 3; bottom: 0; padding: 8px var(--iw-inset) max(env(safe-area-inset-bottom), 8px); background: var(--iw-paper); border-top: 1px solid var(--iw-border); }
	.shortcut.visible { visibility: visible; }
	.shortcut > span { color: var(--iw-ink); font-size: var(--iw-small); }
	.shortcut .iw-action { width: min(100%, 380px); }
	.explore :deep(a), .explore :deep(button) { scroll-margin-bottom: 100px; }
	li { display: grid; grid-template-columns: 46px 1fr; column-gap: 10px; }
	li > span { grid-row: span 2; font-size: 2rem; }
	li .iw-title { margin-top: 0; }
	.scene { display: grid; grid-template-columns: auto 1fr; gap: 4px 16px; }
	.scene > .ic { grid-row: span 4; }
	.scene .iw-link { justify-self: start; }
}
</style>
