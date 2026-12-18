<script setup lang="ts">
import tea from '~/assets/images/iswink/chengdu-tea.webp'
import { destinationPhotos } from '~/config/destinations'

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
const { team, error, pending, refresh } = await useTravelTeam()
const host = computed(() => props.full ? undefined : team.value.find(person => String(person.id) === route.query.host))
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
const hero = props.full ? destinationPhotos.find(p => p.key === 'beijing')?.photo : tea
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
})))

function choose(idea: typeof ideas[number]) {
	if (props.full) {
		const value = t(`travel.companion.services.${idea.key}.name`)
		if (!services.value.includes(value))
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
			:accent="$t(`iw.service.${kind}Accent`)" :lead="$t(`iw.service.${kind}Lead`)" :photo="hero"
		>
			<div ref="primary" class="actions">
				<IwButton :to="`#${anchor}`" arrow>
					{{ $t(full ? 'iw.enquiry.both' : 'iw.enquiry.host') }}
				</IwButton>
				<IwButton :to="full ? '#destinations' : '#cp-staff'" variant="link">
					{{ $t(full ? 'iw.startCity' : 'iw.teamLink') }}
				</IwButton>
			</div>
		</IwPageIntro>
		<div class="explore">
			<slot></slot>
			<IwSection id="cp-scenes" :tone="full ? 'mist' : 'paper'" :title="$t('iw.service.scenes')" :intro="$t('iw.service.scenesLead')">
				<div class="iw-grid-cards">
					<button v-for="idea in ideas" :key="idea.key" class="scene" type="button" @click="choose(idea)">
						<IwIcon :name="idea.icon" />
						<span class="iw-title">{{ $t(`iw.${idea.label}`) }}</span>
						<span>{{ $t(`iw.service.${idea.key}`) }}</span>
						<span class="iw-link">{{ $t('iw.service.sceneAction') }} <IwIcon name="right" /></span>
					</button>
				</div>
			</IwSection>
			<IwSection id="cp-staff" :tone="full ? 'paper' : 'mist'" :title="$t('iw.staff')" :intro="$t('iw.staffIntro')" :to="$path('/staff')" :action="$t('iw.teamLink')">
				<p v-if="pending" role="status">
					{{ $t('iw.loadingTeam') }}
				</p>
				<div v-else-if="error" role="alert">
					{{ $t('iw.loadError') }} <IwButton variant="link" @click="refresh()">
						{{ $t('iw.retryLoad') }}
					</IwButton>
				</div>
				<IwRail v-else-if="team.length" :label="$t('iw.staff')">
					<IwStaffCard v-for="person in team.slice(0, 4)" :key="person.id" :item="person" :book="!full" />
				</IwRail>
				<p v-else>
					{{ $t('iw.noHosts') }}
				</p>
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
				<IwButton :to="`#${anchor}`" arrow>
					{{ $t(full ? 'iw.enquiry.both' : 'iw.enquiry.host') }}
				</IwButton>
			</div>
		</div>
		<IwEnquiryForm ref="enquiry" v-model:activity="activity" v-model:destination="destination" v-model:services="services" :full="full" :host="host?.name">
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
		<IwFaq id="cp-faq" :questions="questions" />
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
.foot { margin: 0 auto; padding-block: 32px; justify-content: center; }
.scene { display: flex; align-items: start; flex-direction: column; justify-content: start; padding: 20px 0 0; gap: 12px; background: none; text-align: left; font: inherit; color: var(--iw-muted); cursor: pointer; border: 0; border-top: 1px solid var(--iw-control-border); }
.scene > .ic { color: var(--iw-brand); width: 34px; height: 34px; margin: 4px 0 8px; }
.scene .iw-title { color: var(--iw-ink); }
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
	.shortcut { display: flex; visibility: hidden; justify-content: center; position: sticky; z-index: 3; bottom: 0; padding: 8px var(--iw-inset) max(env(safe-area-inset-bottom), 8px); background: var(--iw-paper); border-top: 1px solid var(--iw-border); }
	.shortcut.visible { visibility: visible; }
	.shortcut .iw-action { width: min(100%, 380px); }
	.explore :deep(a), .explore :deep(button) { scroll-margin-bottom: 80px; }
	li { display: grid; grid-template-columns: 46px 1fr; column-gap: 10px; }
	li > span { grid-row: span 2; font-size: 2rem; }
	li .iw-title { margin-top: 0; }
	.scene { display: grid; grid-template-columns: auto 1fr; gap: 4px 16px; }
	.scene > .ic { grid-row: span 3; }
	.scene .iw-link { justify-self: start; }
}
</style>
