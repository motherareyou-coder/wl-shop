<script setup lang="ts">
import type { Booking } from '~/types/travel'

defineOptions({ name: 'IwEnquiryForm' })
const props = defineProps<{ full?: boolean, host?: string, providers?: { id: number, name: string, cities: string[] }[] }>()
const destination = defineModel<string>('destination', { default: '' })
const activity = defineModel<string>('activity', { default: '' })
const services = defineModel<string[]>('services', { required: true })
const { t } = useI18n()
const { gtag } = useGtag()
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
	'travel/pre-order/get', user.accessToken && sourceId.value ? sourceId.value : 0,
)
const segment = computed(() => linkedTrip.value?.record?.bookingLinks?.availableSegments[Number(route.query.segment || 0)])
const form = reactive({
	startDate: '',
	endDate: '',
	travelerCount: '1',
	timeSlot: 1,
	hostId: undefined as number | undefined,
	email: '',
	budget: '',
	langs: [] as string[],
	notes: '',
	own: false,
	outline: '',
})
watch(segment, (item) => {
	if (item) {
		destination.value = item.destination
		form.startDate = item.startDate
		form.endDate = item.endDate
	}
}, { immediate: true })
const includeHost = ref(true)
const hostOptions = computed(() => (props.providers || []).filter(person => person.name?.trim()))
const preference = computed(() => props.host && t('iw.enquiry.preferred', { name: props.host }))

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
	includeHost: boolean
	preOrderId?: number
	host?: string
} | null>('iw-host-draft', () => null)
onMounted(() => {
	updateToday()
	if (!props.full && draft.value) {
		const saved = draft.value
		draft.value = null
		if (saved.host === props.host && saved.preOrderId === sourceId.value) {
			Object.assign(form, saved.form)
			destination.value = saved.destination
			services.value = saved.services
			activity.value = saved.activity
			includeHost.value = saved.includeHost
		}
	}
})
watch(() => props.host, () => {
	includeHost.value = true
})

const errors = computed(() => {
	if (!attempted.value)
		return {}
	const count = Number(form.travelerCount)
	return {
		email: props.full && !/^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/.test(form.email.trim()) ? t('iw.invalidEmail') : '',
		city: !destination.value.trim() ? t('iw.enquiry.cityError') : '',
		start: !form.startDate ? t('iw.enquiry.dateError') : form.startDate < today.value ? t('iw.enquiry.past') : segment.value && form.startDate < segment.value.startDate ? t('bookingFlow.within') : '',
		end: !props.full && !form.endDate ? t('iw.enquiry.dateError') : form.endDate && form.endDate < form.startDate ? t('iw.enquiry.order') : segment.value && form.endDate > segment.value.endDate ? t('bookingFlow.within') : '',
		count: !Number.isInteger(count) || count < 1 || count > 50 ? t('iw.enquiry.sizeError') : '',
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
			host: props.host,
			includeHost: includeHost.value,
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
		preferredProviderId: includeHost.value && props.host ? source.value.preferredProviderId : form.hostId,
		destination: segment.value?.destination || destination.value.trim(),
		startDate: form.startDate,
		endDate: form.endDate || undefined,
		travelerCount: Number(form.travelerCount),
		specialRequirements: [includeHost.value && preference.value, activity.value, form.notes.trim()].filter(Boolean).join('\n') || undefined,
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
		gtag('event', 'generate_lead', { source: props.full ? 'full-service-page' : 'companion-page' })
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
	<section :id="full ? 'full-form' : 'cp-form'" ref="section" class="iw-section enquiry" tabindex="-1">
		<div class="iw-container iw-grid">
			<header>
				<p class="iw-label">
					{{ $t(full ? 'iw.full' : 'iw.hosts.tab') }}
				</p>
				<h2 class="iw-heading">
					{{ $t(full ? 'iw.enquiry.both' : 'iw.enquiry.host') }}
				</h2>
				<p v-if="!submitted">
					{{ $t(full ? 'iw.enquiry.bothIntro' : 'iw.enquiry.hostIntro') }}
				</p>
				<slot></slot>
			</header>
			<div v-if="submitted" ref="successEl" class="iw-panel success" tabindex="-1" role="status">
				<IwIcon name="check" />
				<h3 class="iw-title">
					{{ $t('iw.sent') }}
				</h3>
				<p>{{ $t(full ? 'iw.enquiry.bothNext' : 'iw.enquiry.hostNext') }}</p>
				<IwButton v-if="sourceId" :to="$path(`/user/preorder/${sourceId}`)" arrow>
					{{ $t('bookingFlow.trip') }}
				</IwButton>
				<IwButton :to="$path('/user/my-travel') + (full ? '' : '?tab=escort')" arrow>
					{{ $t('iw.enquiry.tracking') }}
				</IwButton>
			</div>
			<form v-else ref="formEl" class="iw-panel" novalidate :aria-busy="submitting" @submit.prevent="submit">
				<small class="wide">{{ $t('iw.enquiry.requirements') }}</small>
				<div v-if="activity" class="activity wide">
					{{ $t('iw.chosenIdea', { name: activity }) }}
					<button type="button" class="iw-icon" :aria-label="$t('iw.changeIdea')" @click="activity = ''">
						<IwIcon name="close" />
					</button>
				</div>
				<div v-if="preference" class="wide">
					<label class="check"><input v-model="includeHost" type="checkbox">{{ preference }}</label>
					<small>{{ $t('iw.enquiry.availability') }}</small>
				</div>
				<IwInput v-if="full" v-model="form.email" :label="$t('iw.email')" type="email" autocomplete="email" :placeholder="$t('iw.emailHint')" :error="errors.email" required />
				<div v-if="sourceId" class="wide booking-stack">
					<strong>{{ $t('bookingFlow.add') }}</strong>
					<small>{{ $t('bookingFlow.independent') }}</small>
					<p v-if="segment">{{ segment.destination }} · {{ period(segment.startDate, segment.endDate) }}</p>
					<template v-else-if="user.accessToken">
						<span role="alert" class="iw-error">{{ $t('bookingFlow.unavailable') }}</span>
						<IwButton variant="link" @click="reloadTrip()">{{ $t('bookingFlow.retry') }}</IwButton>
					</template>
				</div>
				<IwInput v-else v-model="destination" :wide="!full" :label="$t('iw.destination')" :placeholder="$t('iw.where')" :error="errors.city" required />
				<IwDatePicker
					v-model="form.startDate" v-model:invalid-entry="invalidDates.start" :min="today" :label="$t('iw.enquiry.start')"
					:placeholder="$t('travel.custom.startDatePlaceholder')" :error="errors.start" required
				/>
				<IwDatePicker
					v-model="form.endDate" v-model:invalid-entry="invalidDates.end" :min="form.startDate || today" :label="$t('iw.enquiry.end')"
					:placeholder="$t('travel.custom.endDatePlaceholder')" :error="errors.end" :required="!full"
				/>
				<IwInput v-model="form.travelerCount" type="number" min="1" max="50" inputmode="numeric" :label="$t('iw.enquiry.group')" :error="errors.count" required />
				<label v-if="sourceId && !preference && hostOptions.length" class="iw-field wide">
					{{ $t('bookingFlow.prefer') }}
					<select v-model="form.hostId" class="iw-input">
						<option :value="undefined">{{ $t('bookingFlow.match') }}</option>
						<option v-for="person in hostOptions" :key="person.id" :value="person.id">
							{{ person.name }}{{ person.cities?.length ? ` · ${person.cities.join(', ')}` : '' }}
						</option>
					</select>
					<small>{{ $t('iw.enquiry.availability') }}</small>
				</label>
				<label v-if="!full" class="iw-field">
					{{ $t('bookingFlow.time') }}
					<select v-model.number="form.timeSlot" class="iw-input">
						<option v-for="slot in 3" :key="slot" :value="slot">{{ field('ts', slot) }}</option>
					</select>
				</label>
				<label v-if="full && budgetOptions.length" class="iw-field">
					{{ $t('iw.enquiry.budget') }}
					<select v-model="form.budget" class="iw-input">
						<option value="">{{ $t('iw.enquiry.unsure') }}</option>
						<option v-for="budget in budgetOptions" :key="budget">{{ budget }}</option>
					</select>
				</label>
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
		</div>
	</section>
</template>

<style scoped>
.enquiry { background: var(--iw-sand); scroll-margin-top: var(--iw-bar); }
.iw-grid { align-items: start; }
header { grid-column: span 4; }
h2, h3 { margin: 14px 0; text-wrap: balance; }
.iw-panel { grid-column: 6 / -1; padding: var(--iw-padding); }
form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: var(--iw-space-5); }
.activity { display: flex; align-items: center; justify-content: space-between; padding-left: 16px; background: var(--iw-selected); color: var(--iw-brand); border-radius: var(--iw-r-control); font-size: var(--iw-small); }
.wide { grid-column: 1 / -1; }
small { color: var(--iw-muted); font-size: var(--iw-small); }
.options, .submit, .check { display: flex; gap: var(--iw-space-2); align-items: center; }
.options, .submit { flex-wrap: wrap; }
.submit { justify-content: space-between; gap: var(--iw-space-4); }
.submit small { flex: 1 1 210px; }
.check { cursor: pointer; font-size: var(--iw-small); min-height: var(--iw-target); }
.iw-choice { padding: 8px 12px; }
.iw-choice.active { color: var(--iw-hover); border-color: var(--iw-brand); background: var(--iw-selected); }
input[type=checkbox] { accent-color: var(--iw-brand); width: 16px; height: 16px; flex: none; cursor: pointer; }
.success .ic { width: 44px; height: 44px; color: var(--iw-brand); }
.success .iw-action { margin-top: 20px; }
@media (max-width: 1024px) {
	header, .iw-panel { grid-column: 1 / -1; }
}
@media (max-width: 720px) {
	form { grid-template-columns: minmax(0, 1fr); }
	.submit .iw-action { width: 100%; }
}
</style>
