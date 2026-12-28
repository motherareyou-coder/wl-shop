<script setup lang="ts">
import type { FormInstance, FormItemInstance, FormRules } from 'element-plus'

defineOptions({ name: 'CustomPlanZone' })
const notify = useSiteFeedback()
const { t } = useI18n()

const [destCards, trips] = await Promise.all([useDestinations(), useAllTrips()])

// ===== 表单（左宽表单卡 + 右价值点），对接 travel/inquiry/create =====
// 旅行风格（8 项，含原"行程类型" Tab 的口径，收编进偏好）
const styles = ['explore', 'relax', 'culture', 'food', 'romantic', 'family', 'business', 'theme']
const styleItems = computed(() => styles
	.map(key => ({ key, label: t(`tour.customPage.style.${key}`) }))
	.filter(item => item.label))

const budgets = useWinkBudgets()
const perPerson = computed(() => t('travel.custom.budgetPerPerson'))
const budgetItems = computed(() => budgets.value.map(range => ({
	key: range,
	label: range,
	value: `${range}${perPerson.value}`,
})))

const addonKeys = ['car', 'translation', 'photography', 'insurance', 'visa', 'meal']
const addonItems = computed(() =>
	addonKeys.map(k => ({ key: k, label: t(`travel.custom.addonsList.${k}`) })).filter(item => item.label))
// 事件回调内不可调用 $t（setup 上下文限制），文案一律预计算
const needEscortFlagText = $t('travel.custom.needEscortFlag')
const msgFillRequired = $t('Please fill in the required fields')
const msgSubmitOk = $t('Submitted successfully, a planner will contact you soon!')

const { gtag } = useGtag()

// 表单字段（邮箱 / 出发日期 / 目的地必填，其余选填；目的地可点上方卡片带入）
const formRef = ref<FormInstance>()
const startField = ref<FormItemInstance>()
const dayjs = useDayjs()
function today() {
	return dayjs().format('YYYY-MM-DD')
}
async function validateStartDate() {
	await nextTick()
	await startField.value?.validate('change').catch(() => false)
}
function emptyForm() {
	return {
		email: '',
		startDate: '',
		destination: '',
		people: '',
		budget: '',
		preferences: [] as string[],
		specialRequirements: '',
		needEscort: false,
	}
}
const form = reactive(emptyForm())
const selectedAddons = ref<string[]>([])
// 限定公开的行程和选项。只预填可编辑字段，不添加跟踪参数或个人信息。
const initialQuery = useRoute().query
const source = useTripSource()
const city = destCards.find(item => item.id === source.value.destinationId)
if (city)
	form.destination = city.name
const destinationId = useId()
const chosenId = computed(() => findDestinationId(destCards, form.destination))
const quick = ref(false)
const quickName = ref('')
const quickError = ref('')
const zone = ref<HTMLElement>()
function focusField(selector = 'input') {
	nextTick(() => {
		const el = zone.value?.querySelector<HTMLElement>(selector)
		el?.focus({ preventScroll: true })
		el?.scrollIntoView({ block: 'center' })
	})
}
function toggleQuick() {
	quick.value = !quick.value
	quickError.value = ''
	formRef.value?.clearValidate()
	focusField()
}
const submitting = ref(false)
const submitted = ref(false)
const submittedInquiryId = ref<number | null>(null)
const consult = useTripConsultation()
async function sendQuick() {
	if (submitting.value)
		return
	quickError.value = ''
	if (!quickName.value.trim() || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(form.email.trim())) {
		quickError.value = quickName.value.trim() ? t('iw.invalidEmail') : t('tour.form.nameRequired')
		focusField(quickName.value.trim() ? 'input[name=email]' : 'input[name=name]')
		return
	}
	if (form.people && !/^[1-9]\d{0,5}$/.test(form.people)) {
		quickError.value = t('iw.invalidCount')
		focusField('input[name=people]')
		return
	}
	submitting.value = true
	try {
		await consult({
			name: quickName.value.trim(),
			email: form.email.trim(),
			destination: form.destination.trim() || undefined,
			destinationId: chosenId.value,
			travelerCount: form.people ? Number(form.people) : undefined,
			message: [form.specialRequirements, ...form.preferences, ...addonLabels(), form.budget, form.needEscort && needEscortFlagText, form.startDate].filter(Boolean).join('\n') || undefined,
		})
		submitted.value = true
		focusField('.plan-form__success')
		gtag('event', 'generate_lead', { source: 'custom-consultation' })
	}
	catch {
		quickError.value = t('iw.failed')
	}
	finally {
		submitting.value = false
	}
}
function addonLabels() {
	return addonItems.value.filter(item => selectedAddons.value.includes(item.key)).map(item => item.label)
}
// ?journey=<行程编号>：从行程页、分享链接进来时带入目的地和一条说明
const journeyValue = String(initialQuery.journey || '')
const journey = trips.find(t => String(t.id) === journeyValue)
if (journey) {
	// 按线路实际关联的目的地预填。跨城线路保留全部地名，单个编号只在明确选中一地时提交。
	const places = (journey.destinationIds || [])
		.map(id => destCards.find(place => place.id === id)?.name)
		.filter(Boolean)
	const name = String(journey.title || '').split('·')[0].trim()
	form.destination = city?.name || places.join(', ') || name
	form.specialRequirements = t('tour.customPage.journeyBrief', { name, n: journey.days })
}
// ?extras=car,meal：预选附加服务（旧链接兼容）
const journeyExtras = ['car', 'translation', 'photography', 'meal']
const requested = String(initialQuery.extras || '').split(',')
selectedAddons.value = journeyExtras.filter(key => requested.includes(key))

const rules = computed<FormRules>(() => ({
	email: [
		{ required: true, message: t('travel.custom.v.emailRequired'), trigger: 'blur' },
		{ type: 'email', message: t('travel.custom.v.emailFormat'), trigger: 'blur' },
	],
	startDate: [
		{ required: true, message: t('travel.custom.v.startDateRequired'), trigger: 'change' },
		{ validator: (_rule, date: string) => date >= today(), message: t('iw.enquiry.past'), trigger: 'change' },
	],
	destination: [{ required: true, whitespace: true, message: t('travel.custom.v.destinationRequired'), trigger: 'change' }],
	people: [{ pattern: /^[1-9]\d{0,5}$/, message: t('iw.invalidCount'), trigger: 'blur' }],
}))

function toggleStyle(label: string) {
	const idx = form.preferences.indexOf(label)
	idx >= 0 ? form.preferences.splice(idx, 1) : form.preferences.push(label)
}

function toggleAddon(key: string) {
	const idx = selectedAddons.value.indexOf(key)
	idx >= 0 ? selectedAddons.value.splice(idx, 1) : selectedAddons.value.push(key)
}

async function submit() {
	if (quick.value)
		return sendQuick()
	if (submitting.value)
		return
	if (!formRef.value)
		return
	quickError.value = ''
	await formRef.value.validate(async (valid) => {
		if (!valid) {
			notify(msgFillRequired)
			focusField('.is-error input, input[aria-invalid=true]')
			return
		}
		submitting.value = true
		try {
			// 注意：回调内不可调用 $t（setup 上下文限制），一律用预计算文案
			const addonLabelList = addonLabels()
			const result = await $api<number>('travel/inquiry/create', {
				method: 'post',
				body: {
					...source.value,
					routeId: journey?.id,
					destinationId: chosenId.value,
					email: form.email.trim(),
					destination: form.destination.trim(),
					startDate: form.startDate,
					travelerCount: form.people ? Number(form.people) : undefined,
					budget: form.budget || undefined,
					preferences: JSON.stringify([...form.preferences, ...addonLabelList]),
					specialRequirements: [
						form.specialRequirements,
						form.needEscort ? needEscortFlagText : '',
					].filter(Boolean).join('\n') || undefined,
					needEscort: form.needEscort,
				},
			})
			submittedInquiryId.value = result
			submitted.value = true
			notify(msgSubmitOk, 'success')
			focusField('.plan-form__success')
			gtag('event', 'generate_lead', { source: 'custom-trip-page' })
		}
		catch {
			quickError.value = t('iw.failed')
		}
		finally {
			submitting.value = false
		}
	})
}

function resetForm() {
	// 成功页已卸载表单，直接重置数据，也清掉上次的套餐预填和选项。
	Object.assign(form, emptyForm())
	quick.value = false
	quickName.value = quickError.value = ''
	selectedAddons.value = []
	submittedInquiryId.value = null
	submitted.value = false
	focusField()
}

function tr(key: string, fallback: string) {
	const value = t(key)
	return value !== key ? value : fallback
}
</script>

<template>
	<IwPlannerFrame mode="custom" :destination="form.destination">
		<section id="custom-form" ref="zone" class="plan-form">
			<div v-if="submitted" class="plan-form__success" tabindex="-1" role="status">
				<div class="plan-form__success-icon">
					✓
				</div>
				<h2 class="plan-form__success-title">
					{{ $t('travel.custom.successTitle') }}
				</h2>
				<p class="plan-form__success-desc">
					<template v-if="quick">
						{{ $t('Submitted successfully, a planner will contact you soon!') }}
					</template>
					<template v-else>
						{{ $t('travel.custom.successDesc1') }}<br>
						{{ $t('travel.custom.successDesc2') }}
					</template>
				</p>
				<div class="plan-form__success-actions">
					<NuxtLink
						v-if="submittedInquiryId"
						:to="$path('/user/my-travel?tab=travel')"
						class="plan-form__success-btn plan-form__success-btn--primary"
					>
						{{ $t('travel.custom.viewMyRequest') }}
					</NuxtLink>
					<button
						type="button"
						class="plan-form__success-btn plan-form__success-btn--secondary"
						@click="resetForm"
					>
						{{ $t('travel.custom.submitAnother') }}
					</button>
				</div>
			</div>
			<el-form
				v-else
				ref="formRef" novalidate
				:aria-busy="submitting"
				:model="form"
				:rules="rules"
				label-position="top"
				class="plan-form__card"
				@submit.prevent="submit"
			>
				<h2>{{ $t('explore.plans') }}</h2>
				<p class="requirements">
					{{ $t(quick ? 'explore.required' : 'iw.enquiry.requirements') }}
				</p>
				<div class="form-fields">
					<el-form-item v-if="quick" :label="$t('iw.name')" required>
						<el-input v-model="quickName" name="name" maxlength="120" autocomplete="name" />
					</el-form-item>
					<el-form-item
						:label="$t('travel.custom.destPref')"
						:prop="quick ? undefined : 'destination'"
						:for="destinationId"
					>
						<IwDestinationInput
							v-model="form.destination" :input-id="destinationId" :places="destCards"
							:placeholder="$t('explore.region')" :required="!quick"
							@update:model-value="formRef?.clearValidate('destination')"
						/>
					</el-form-item>
					<el-form-item :label="$t('travel.custom.travelerCount')" prop="people">
						<el-input
							v-model.trim="form.people" name="people" maxlength="6"
							inputmode="numeric"
							:placeholder="tr('tour.customPage.peoplePh', '如：3')"
						/>
					</el-form-item>
					<el-form-item v-if="!quick" ref="startField" :label="$t('travel.custom.startDate')" prop="startDate" :show-message="false">
						<IwDatePicker
							v-model="form.startDate" :min="today()" required :placeholder="$t('travel.custom.startDatePlaceholder')"
							:error="startField?.validateState === 'error' ? startField.validateMessage : ''"
							@update:model-value="validateStartDate"
						/>
					</el-form-item>
					<el-form-item :label="$t('travel.custom.email')" prop="email">
						<el-input v-model.trim="form.email" type="email" autocomplete="email" maxlength="254" name="email" :placeholder="$t('travel.custom.emailPlaceholder')" />
					</el-form-item>
				</div>
				<div v-if="!quick && styleItems.length" class="plan-form__group">
					<span class="plan-form__group-label">{{ tr('tour.customPage.styleLabel', '旅行风格') }}</span>
					<div class="plan-form__pills">
						<button
							v-for="item in styleItems"
							:key="item.key"
							type="button"
							class="iw-choice plan-form__pill"
							:class="{ 'plan-form__pill--on': form.preferences.includes(item.label) }"
							:aria-pressed="form.preferences.includes(item.label)"
							@click="toggleStyle(item.label)"
						>
							{{ item.label }}
						</button>
					</div>
				</div>

				<details v-if="!quick && (budgetItems.length || addonItems.length)">
					<summary>{{ $t('explore.moreChoices') }}</summary>
					<div v-if="!quick && budgetItems.length" class="plan-form__group">
						<span class="plan-form__group-label">{{ tr('tour.customPage.budgetEach', '预算范围（每人）') }}</span>
						<div class="plan-form__pills">
							<button
								v-for="item in budgetItems"
								:key="item.key"
								type="button"
								class="iw-choice plan-form__pill"
								:class="{ 'plan-form__pill--on': form.budget === item.value }"
								:aria-pressed="form.budget === item.value"
								@click="form.budget = form.budget === item.value ? '' : item.value"
							>
								{{ item.label }}
							</button>
						</div>
					</div>
					<div v-if="!quick && addonItems.length" class="plan-form__group">
						<span class="plan-form__group-label">{{ $t('travel.custom.addons') }}</span>
						<div class="plan-form__pills">
							<button
								v-for="item in addonItems"
								:key="item.key"
								type="button"
								class="iw-choice plan-form__pill"
								:class="{ 'plan-form__pill--on': selectedAddons.includes(item.key) }"
								:aria-pressed="selectedAddons.includes(item.key)"
								@click="toggleAddon(item.key)"
							>
								{{ item.label }}
							</button>
						</div>
					</div>
				</details>
				<el-form-item :label="tr('tour.customPage.briefLabel', '个性化简述')">
					<el-input
						v-model="form.specialRequirements" maxlength="1500"
						type="textarea"
						:rows="3"
						:placeholder="tr('tour.customPage.briefPh', '用一句话描述您理想中的旅程：和谁同行、想体验什么、有什么特别期待…')"
					/>
				</el-form-item>

				<label class="plan-form__escort">
					<input v-model="form.needEscort" type="checkbox">
					{{ $t('travel.custom.needEscort') }}
				</label>

				<p v-if="quickError" class="iw-error" role="alert">
					{{ quickError }}
				</p>
				<IwPrivacyNote />
				<IwButton class="plan-form__submit" type="submit" :loading="submitting" arrow>
					{{ submitting ? $t('travel.custom.submitting') : $t(quick ? 'bookingFlow.consult' : 'iw.submit') }}
				</IwButton>
				<button class="iw-link" type="button" :disabled="submitting" @click="toggleQuick">
					{{ $t(quick ? 'bookingFlow.toFull' : 'bookingFlow.toQuick') }}
				</button>
			</el-form>
		</section>
	</IwPlannerFrame>
</template>

<style scoped>
.plan-form { scroll-margin-top: calc(var(--iw-bar) + 24px); }
.plan-form__card h2 { margin-bottom: var(--iw-space-2); }
.plan-form__card .requirements { margin: 0 0 var(--iw-space-5); }
.plan-form__escort input { width: 16px; height: 16px; flex: none; accent-color: var(--iw-brand); }
.plan-form__success { display: grid; gap: var(--iw-space-3); }
.plan-form__success-icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--iw-selected); color: var(--iw-brand); font-size: 24px; }
.plan-form :deep(.is-error .iw-input) { border-color: var(--iw-danger); }
.form-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 18px; }
.plan-form__card { display: flex; flex-direction: column; --mi-color-primary: var(--iw-brand); --mi-text-color-placeholder: var(--iw-muted); }
.plan-form__group { margin: 4px 0 18px; }
.plan-form__group-label, .plan-form :deep(.mi-form-item__label) { color: var(--iw-ink); font: 620 14px/1.45 var(--iw-sans); }
.plan-form :deep(.mi-form-item) { min-width: 0; }
.plan-form :deep(.mi-form-item__error) { position: static; line-height: 1.4; overflow-wrap: anywhere; }
.plan-form :deep(.mi-input__inner:focus-visible) { outline: none; box-shadow: none; }
.plan-form :deep(.mi-form-item__content) { display: block; }
.plan-form :deep(.mi-input__wrapper), .plan-form :deep(.mi-textarea__inner) {
	min-height: 48px; border-radius: var(--iw-r-control); background: var(--iw-paper); box-shadow: inset 0 0 0 1px var(--iw-control-border);
}
.plan-form :deep(.mi-input__inner), .plan-form :deep(.mi-textarea__inner) { font: 400 16px/1.5 var(--iw-sans); color: var(--iw-ink); }
.plan-form :deep(.is-error .mi-input__wrapper) { box-shadow: inset 0 0 0 1px var(--iw-danger); }
.plan-form :deep(.mi-input__wrapper.is-focus), .plan-form :deep(.mi-textarea__inner:focus) { outline: 2px solid var(--iw-brand); }
.plan-form__pills, .plan-form__success-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.plan-form__pill { min-height: 44px; padding: 8px 13px; font-size: 14px; }

.plan-form__escort, summary { display: flex; align-items: center; gap: 10px; font-size: 14px; cursor: pointer; min-height: 44px; }
summary { display: list-item; color: var(--iw-brand); font-weight: 620; padding-block: 10px; }
details { margin-bottom: 16px; border-block: 1px solid var(--iw-border); }
.plan-form__submit { margin-top: 16px; }
.plan-form .plan-form__success-btn--primary { background: var(--iw-brand); color: var(--iw-surface); }
.plan-form__success-btn { min-height: var(--iw-target); padding: 12px 16px; background: var(--iw-mist); color: var(--iw-brand); border-radius: var(--iw-r-pill); }
@media (max-width:540px) { .form-fields { grid-template-columns: minmax(0,1fr); } }
</style>
