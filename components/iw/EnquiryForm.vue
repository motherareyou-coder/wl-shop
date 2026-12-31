<script setup lang="ts">
import type { StaffVO } from '~/composables/useStaffApi'
import type { Booking } from '~/types/travel'

defineOptions({ name: 'IwEnquiryForm' })
const props = defineProps<{ full?: boolean, places: { id: number, name: string }[], providers: StaffVO[] }>()
const hostId = defineModel<number>('hostId')
const destination = defineModel<string>('destination', { default: '' })
const activity = defineModel<string>('activity', { default: '' })
const services = defineModel<string[]>('services', { required: true })
const { t } = useI18n()
const trackLead = useTripLead()
const user = useUserStore()
const router = useRouter()
const route = useRoute()
const login = $path('/login')
const section = ref<HTMLElement>()
async function focusForm() {
	await nextTick()
	section.value?.focus({ preventScroll: true })
	section.value?.scrollIntoView({ block: 'start' })
}
defineExpose({ focusForm })
const formEl = ref<HTMLFormElement>()
const successEl = ref<HTMLElement>()
const submitting = ref(false)
const submitted = ref(false)
const failed = ref(false)
const attempted = ref(false)
const today = ref('')
const invalidDates = reactive({ start: false, end: false })
const budgetOptions = useWinkBudgets()
const languages = computed(() => Array.from({ length: 6 }, (_, i) => t(`travel.companion.langOpts[${i}]`)).filter(Boolean))
const help = computed(() => (props.full
	? ['culture', 'business', 'romance', 'special'].map(key => ({ label: t(`travel.companion.services.${key}.name`), value: t(`travel.companion.services.${key}.name`) }))
	: ['translation', 'guide', 'escort', 'photography', 'other'].map((key, i) => ({ label: t(`iw.enquiry.${key}`), value: t(`travel.companion.svcTypeOpts[${i}]`) })))
	.filter(item => item.label && item.value))
const source = useTripSource()
const sourceId = computed(() => props.full ? undefined : source.value.preOrderId)
const { field, period } = useBookingLabels()
const { data: linkedTrip, refresh: reloadTrip } = await useMemberRecord<Booking>(
	'travel/pre-order/get',
	user.accessToken && sourceId.value ? sourceId.value : 0,
)
const segment = computed(() => linkedTrip.value?.record?.bookingLinks?.availableSegments[Number(route.query.segment || 0)])
const form = reactive({
	startDate: '',
	endDate: '',
	travelerCount: '1',
	timeSlot: 1,
	email: '',
	budget: '',
	langs: [] as string[],
	notes: '',
	own: false,
	outline: '',
})
const firstDay = computed(() => segment.value && segment.value.startDate > today.value ? segment.value.startDate : today.value)
const firstEndDay = computed(() => form.startDate > firstDay.value ? form.startDate : firstDay.value)

function dateError(date: string, end = false) {
	if (!date)
		return attempted.value && !(end && props.full) ? t('iw.enquiry.dateError') : ''
	if (date < today.value)
		return t('iw.enquiry.past')
	if (segment.value && (date < segment.value.startDate || date > segment.value.endDate))
		return t('bookingFlow.within')
	return end && date < form.startDate ? t('iw.enquiry.order') : ''
}
watch(segment, (item) => {
	if (item) {
		destination.value = item.destination
		invalidDates.start = invalidDates.end = false
		form.startDate = item.startDate
		form.endDate = item.endDate
	}
}, { immediate: true })
const hostOptions = computed(() => props.providers.filter(person => person.name?.trim()))
const hostItems = computed(() => [
	{ value: undefined, label: t('bookingFlow.match') },
	...hostOptions.value.map(({ id, name, cities, baseLocation }) => ({ value: id, label: [name, baseLocation || cities.join(', ')].filter(Boolean).join(' · ') })),
])
const slots = computed(() => [1, 2, 3].map(value => ({ value, label: field('ts', value) })))
const budgets = computed(() => [
	{ value: '', label: t('iw.enquiry.unsure') },
	...budgetOptions.value.map(value => ({ value, label: value })),
])
const host = computed(() => hostOptions.value.find(person => person.id === hostId.value))
const languageMismatch = computed(() => host.value?.languages.length && form.langs.some(lang => !host.value?.languages.includes(lang)))
function chooseHost(id?: number) {
	hostId.value = id
	const person = hostOptions.value.find(item => item.id === id)
	if (person && !sourceId.value && (!props.full || !destination.value.trim()))
		destination.value = person.baseLocation || person.cities[0] || destination.value
}

function updateToday() {
	const now = new Date()
	today.value = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
// 仅在本次 SPA 登录往返中保留填过的内容。不写入 URL 或本地持久化存储。
const draft = useState<{
	form: typeof form
	destination: string
	activity: string
	services: string[]
	hostId?: number
	preOrderId?: number
	sourceHostId?: number
} | null>('iw-host-draft', () => null)
onMounted(() => {
	updateToday()
	if (!props.full && draft.value) {
		const saved = draft.value
		draft.value = null
		if (saved.sourceHostId === source.value.preferredProviderId && saved.preOrderId === sourceId.value) {
			Object.assign(form, saved.form)
			destination.value = saved.destination
			services.value = saved.services
			activity.value = saved.activity
			hostId.value = saved.hostId
		}
	}
})

const errors = computed(() => {
	const dates = { start: dateError(form.startDate), end: dateError(form.endDate, true) }
	if (!attempted.value)
		return { ...dates }
	const count = Number(form.travelerCount)
	return {
		email: props.full && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(form.email.trim()) ? t('iw.invalidEmail') : '',
		city: !destination.value.trim() ? t('iw.enquiry.cityError') : '',
		...dates,
		count: !/^[1-9]\d?$/.test(form.travelerCount) || count > 50 ? t('iw.enquiry.sizeError') : '',
	}
})

function choices(values: string[]) {
	return values.length ? JSON.stringify(values) : undefined
}

async function submit() {
	if (submitting.value || submitted.value)
		return
	if (!props.full && !user.accessToken) {
		draft.value = {
			form: { ...form, langs: [...form.langs] },
			destination: destination.value,
			activity: activity.value,
			services: [...services.value],
			sourceHostId: source.value.preferredProviderId,
			hostId: host.value?.id,
			preOrderId: sourceId.value,
		}
		const back = `${route.fullPath.split('#')[0]}#cp-form`
		await router.push(`${login}?redirect=${encodeURIComponent(back)}`)
		return
	}
	updateToday()
	attempted.value = true
	if (sourceId.value && !segment.value) {
		failed.value = true
		return
	}
	failed.value = false
	if (invalidDates.start || invalidDates.end || Object.values(errors.value).some(Boolean)) {
		await nextTick()
		formEl.value?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()
		return
	}
	submitting.value = true
	const common = {
		...source.value,
		preOrderId: sourceId.value,
		preferredProviderId: host.value?.id,
		destinationId: segment.value ? source.value.destinationId : findDestinationId(props.places, destination.value),
		destination: segment.value?.destination || destination.value.trim(),
		startDate: form.startDate,
		endDate: form.endDate || undefined,
		travelerCount: Number(form.travelerCount),
		specialRequirements: [host.value && t('iw.enquiry.preferred', { name: host.value.name }), activity.value, form.notes.trim()].filter(Boolean).join('\n') || undefined,
	}
	try {
		if (props.full) {
			await $api<number>('travel/inquiry/create', {
				method: 'post',
				body: {
					...common,
					email: form.email.trim(),
					budget: form.budget || undefined,
					preferences: choices([...services.value, ...form.langs]),
					serviceType: 2,
					needEscort: true,
				},
			})
		}
		else {
			await $api<number>('travel/escort-inquiry/create', {
				method: 'post',
				body: {
					...common,
					timeSlot: form.timeSlot,
					languageNeeds: choices(form.langs),
					serviceTypes: choices(services.value),
					isOwnItinerary: form.own,
					ownItineraryDesc: form.own ? form.outline : undefined,
				},
			})
		}
		submitted.value = true
		trackLead(props.full ? 'full-service-page' : 'companion-page')
		await nextTick()
		successEl.value?.focus()
	}
	catch {
		failed.value = true
	}
	finally {
		submitting.value = false
	}
}
</script>

<template>
	<section :id="full ? 'full-form' : 'cp-form'" ref="section" class="enquiry" tabindex="-1">
		<div v-if="submitted" ref="successEl" class="iw-panel success" tabindex="-1" role="status">
			<IwIcon name="check" />
			<h2 class="iw-title">
				{{ $t('iw.sent') }}
			</h2>
			<p>{{ $t(full ? 'iw.enquiry.bothNext' : 'iw.enquiry.hostNext') }}</p>
			<IwButton v-if="sourceId" :to="$path(`/user/preorder/${sourceId}`)" arrow>
				{{ $t('bookingFlow.trip') }}
			</IwButton>
			<IwButton :to="$path('/user/my-travel') + (full ? '' : '?tab=escort')" arrow>
				{{ $t('iw.enquiry.tracking') }}
			</IwButton>
		</div>
		<form v-else ref="formEl" class="planner-form" novalidate :aria-busy="submitting" @submit.prevent="submit">
			<h2 class="wide">
				{{ $t(full ? 'explore.plans' : 'explore.when') }}
			</h2>
			<small class="wide">{{ $t('iw.enquiry.requirements') }}</small>
			<div v-if="activity" class="activity wide">
				{{ $t('iw.chosenIdea', { name: activity }) }}
				<button type="button" class="iw-icon" :aria-label="$t('iw.changeIdea')" @click="activity = ''">
					<IwIcon name="close" />
				</button>
			</div>
			<IwInput v-if="full" v-model="form.email" :label="$t('iw.email')" type="email" maxlength="254" autocomplete="email" :placeholder="$t('iw.emailHint')" :error="errors.email" required />
			<div v-if="sourceId" class="wide booking-stack">
				<strong>{{ $t('bookingFlow.add') }}</strong>
				<small>{{ $t('bookingFlow.independent') }}</small>
				<p v-if="segment">
					{{ segment.destination }} · {{ period(segment.startDate, segment.endDate) }}
				</p>
				<template v-else-if="user.accessToken">
					<span role="alert" class="iw-error">{{ $t('bookingFlow.unavailable') }}</span>
					<IwButton variant="link" @click="reloadTrip()">
						{{ $t('bookingFlow.retry') }}
					</IwButton>
				</template>
			</div>
			<IwDestinationInput v-else v-model="destination" :places="places" :wide="!full" :label="$t('iw.destination')" :placeholder="$t('iw.where')" :error="errors.city" required />
			<IwDatePicker
				v-model="form.startDate" v-model:invalid-entry="invalidDates.start" :min="firstDay" :max="segment?.endDate" :label="$t('iw.enquiry.start')"
				:placeholder="$t('travel.custom.startDatePlaceholder')" :error="errors.start" required
			/>
			<IwDatePicker
				v-model="form.endDate" v-model:invalid-entry="invalidDates.end" :min="firstEndDay" :max="segment?.endDate" :label="$t('iw.enquiry.end')"
				:placeholder="$t('travel.custom.endDatePlaceholder')" :error="errors.end" :required="!full"
			/>
			<IwInput v-model="form.travelerCount" name="travelerCount" inputmode="numeric" :label="$t('iw.enquiry.group')" :error="errors.count" required />
			<label v-if="!full" class="iw-field">
				{{ $t('bookingFlow.time') }}
				<IwSelect v-model="form.timeSlot" :items="slots" :label="$t('bookingFlow.time')" name="timeSlot" />
			</label>
			<label v-if="full && budgetOptions.length" class="iw-field">
				{{ $t('iw.enquiry.budget') }}
				<IwSelect v-model="form.budget" :items="budgets" :label="$t('iw.enquiry.budget')" name="budget" />
			</label>
			<div v-if="hostOptions.length" class="wide">
				<label class="iw-field">
					{{ $t('bookingFlow.prefer') }}
					<IwSelect :model-value="host?.id" :items="hostItems" :label="$t('bookingFlow.prefer')" name="hostId" @update:model-value="chooseHost" />
				</label>
				<div v-if="host" class="host-match" aria-live="polite">
					<NuxtLink class="host-match__photo" :to="$path(`/staff/${host.id}`)" :aria-label="host.name" target="_blank" rel="noopener">
						<IwPortrait :item="host" bare />
					</NuxtLink>
					<div>
						<strong>{{ [host.name, host.languages.join(', ')].filter(Boolean).join(' · ') }}</strong>
						<p>{{ $t(languageMismatch ? 'iw.enquiry.languageMismatch' : 'iw.enquiry.availability') }}</p>
					</div>
				</div>
			</div>
			<div v-if="help.length" class="wide iw-field" role="group" :aria-label="$t(full ? 'iw.enquiry.interests' : 'iw.enquiry.hostHelp')">
				{{ $t(full ? 'iw.enquiry.interests' : 'iw.enquiry.hostHelp') }}
				<div class="options">
					<label v-for="item in help" :key="item.value" class="iw-choice" :class="{ active: services.includes(item.value) }">
						<input v-model="services" type="checkbox" :value="item.value">{{ item.label }}
					</label>
				</div>
			</div>
			<div v-if="languages.length" class="wide iw-field" role="group" :aria-label="$t('iw.enquiry.languages')">
				{{ $t('iw.enquiry.languages') }}
				<div class="options">
					<label v-for="lang in languages" :key="lang" class="iw-choice" :class="{ active: form.langs.includes(lang) }">
						<input v-model="form.langs" type="checkbox" :value="lang">{{ lang }}
					</label>
				</div>
			</div>
			<label v-if="!full && !sourceId" class="wide check"><input v-model="form.own" type="checkbox">{{ $t('iw.enquiry.own') }}</label>
			<IwInput v-if="form.own" v-model="form.outline" wide :label="$t('iw.enquiry.outline')" type="textarea" />
			<IwInput v-model="form.notes" wide type="textarea" :label="$t('iw.enquiry.notes')" :placeholder="$t('iw.enquiry.placeholder')" />
			<div class="wide submit">
				<IwPrivacyNote />
				<IwButton type="submit" :loading="submitting" arrow>
					{{ $t(full ? 'iw.submit' : user.accessToken ? 'iw.enquiry.hostAction' : 'iw.loginToSend') }}
				</IwButton>
			</div>
			<p v-if="failed" role="alert" class="iw-error wide">
				{{ $t('iw.failed') }}
			</p>
		</form>
	</section>
</template>

<style scoped>
.enquiry { scroll-margin-top: calc(var(--iw-bar) + 16px); }
.enquiry:focus { outline: none; }
.enquiry:focus-visible .planner-form h2 { color: var(--iw-brand); text-decoration: underline; text-underline-offset: var(--iw-space-2); }
.planner-form h2 { margin-bottom: 0; }
form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: var(--iw-space-5); }
.host-match { display: flex; align-items: center; gap: var(--iw-space-4); padding-top: var(--iw-space-4); font-size: var(--iw-small); line-height: 1.4; overflow-wrap: anywhere; }
.host-match__photo { flex: none; width: 56px; height: 56px; border-radius: 50%; overflow: hidden; }
.host-match__photo :deep(img) { width: 100%; height: 100%; object-fit: cover; }
.host-match__photo :deep(.initials) { font-size: var(--iw-small); }
.activity { display: flex; align-items: center; justify-content: space-between; padding-left: 16px; background: var(--iw-selected); color: var(--iw-brand); border-radius: var(--iw-r-control); font-size: var(--iw-small); }
.wide { grid-column: 1 / -1; }
small { color: var(--iw-muted); font-size: var(--iw-small); }
.options, .submit, .check { display: flex; gap: var(--iw-space-2); align-items: center; }
.options, .submit { flex-wrap: wrap; }
.submit { justify-content: space-between; gap: var(--iw-space-4); }
.submit small { flex: 1 1 210px; }
.planner-form > .iw-field { min-width: 0; }
.iw-choice:focus-within { outline: 2px solid var(--iw-focus); outline-offset: 2px; }
.check { cursor: pointer; font-size: var(--iw-small); min-height: var(--iw-target); }
.iw-choice { padding: 8px 12px; }
.iw-choice.active { color: var(--iw-hover); border-color: var(--iw-brand); background: var(--iw-selected); }
input[type=checkbox] { accent-color: var(--iw-brand); width: 16px; height: 16px; flex: none; cursor: pointer; }
.success .ic { width: 44px; height: 44px; color: var(--iw-brand); }
.success .iw-action { margin-top: 20px; }

@media (max-width: 540px) {
	form { grid-template-columns: minmax(0, 1fr); }
}
</style>
