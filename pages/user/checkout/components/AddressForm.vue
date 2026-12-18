<script setup lang="ts">
import type { Address, Country } from '~/types'

defineOptions({ name: 'CheckoutAddressForm' })
const props = defineProps<{ address?: Address }>()
const emit = defineEmits<{ saved: [id?: number] }>()
interface Region { id: number, name: string, leaf?: boolean }
const { t } = useI18n()
const original = props.address
const country = ref(Number(original?.countryId) || 0)
const state = ref(Number(original?.stateId) || 0)
const city = ref(Number(original?.cityId || original?.areaId) || 0)
const makeDefault = ref(!!original?.defaultStatus)
const fields = [
	{ key: 'name', label: 'first', min: 1, max: 17, autocomplete: 'given-name' },
	{ key: 'lastName', label: 'last', min: 1, max: 17, autocomplete: 'family-name' },
	{ key: 'detailAddress', label: 'street', min: 2, max: 30, autocomplete: 'address-line1' },
	{ key: 'detailAddress2', label: 'street2', min: 2, max: 28, autocomplete: 'address-line2' },
	{ key: 'houseNumber', label: 'house', min: 1, max: 10, autocomplete: 'off' },
	{ key: 'postCode', label: 'post', min: 5, max: 10, autocomplete: 'postal-code' },
	{ key: 'mobile', label: 'mobile', min: 1, max: undefined, autocomplete: 'tel-national' },
	{ key: 'email', label: 'email', min: 5, max: 50, autocomplete: 'email' },
] as const
const values = reactive<Record<string, string>>(Object.fromEntries(fields.map(f => [f.key, String(original?.[f.key] || '')])))
const params = useParamsStore()
const countries = ref<Country[]>([])
const states = ref<Region[]>([])
const cities = ref<Region[]>([])
const phone = computed(() => {
	const code = countries.value.find(c => Number(c.id) === country.value)?.phonecode
	return code ? `+${String(code).replace(/^\+/, '')}` : ''
})
const busy = ref(false)
const loading = ref(false)
const failed = ref(false)
const areaError = ref(false)
const submitted = ref(false)
const form = ref<HTMLFormElement>()
const errors = computed(() => Object.fromEntries(fields.map(({ key, min, max }) => {
	const value = values[key].trim()
	let message = ''
	if (!value)
		message = t('iw.shop.required')
	else if (max && (value.length < min || value.length > max))
		message = t('iw.shop.characterLimit', { min, max })
	else if (key === 'email')
		message = memberEmailError(value, t)
	return [key, message]
})))
const canSelectCity = computed(() => state.value && !states.value.find(item => Number(item.id) === state.value)?.leaf)
const needsCity = computed(() => !!canSelectCity.value && !!cities.value.length)
async function regions(url: string, filter: Record<string, number>) {
	const result = await $api<Region | Region[]>(url, { params: filter })
	return Array.isArray(result) ? result : result ? [result] : []
}
async function load(change?: 'country' | 'state') {
	areaError.value = false
	loading.value = true
	if (change === 'country') {
		state.value = 0
		states.value = []
	}
	if (change) {
		city.value = 0
		cities.value = []
	}
	try {
		if (!countries.value.length) {
			await params.getCountries()
			countries.value = params.countries
		}
		if (country.value && change !== 'state')
			states.value = await regions('system/area/getAreaStateByCountryId', { countryId: country.value })
		if (canSelectCity.value)
			cities.value = await regions('system/area/getAreaCityByStateId', { stateId: state.value })
		if (!countries.value.length || (country.value && !states.value.length))
			areaError.value = true
	}
	catch {
		areaError.value = true
	}
	finally {
		loading.value = false
	}
}
onMounted(() => load())
async function submit() {
	submitted.value = true
	if (busy.value || loading.value || areaError.value)
		return
	if (Object.values(errors.value).some(Boolean) || !country.value || !state.value || (needsCity.value && !city.value)) {
		await nextTick()
		form.value?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()
		return
	}
	busy.value = true
	failed.value = false
	try {
		const id = original?.id
		const created = await $api<number | boolean>(`member/address/${id ? 'update' : 'create'}`, {
			method: id ? 'put' : 'post',
			body: {
				...Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])),
				id,
				defaultStatus: makeDefault.value,
				countryId: country.value,
				countryPhoneCode: phone.value,
				stateId: state.value,
				cityId: needsCity.value ? city.value : undefined,
				areaId: needsCity.value ? city.value : state.value,
			},
		})
		emit('saved', id || (typeof created === 'number' ? created : undefined))
	}
	catch {
		failed.value = true
	}
	finally {
		busy.value = false
	}
}
</script>

<template>
	<form ref="form" novalidate class="booking-stack" @submit.prevent="submit">
		<div class="fields">
			<label class="iw-field wide">
				{{ t('iw.shop.country') }}
				<select v-model.number="country" name="country" class="iw-input" required :disabled="loading" :aria-invalid="submitted && !country" @change="load('country')">
					<option :value="0" disabled>{{ t('iw.shop.chooseRegion') }}</option>
					<option v-for="item in countries" :key="item.id" :value="item.id">{{ item.name }}</option>
				</select>
			</label>
			<label v-if="country" class="iw-field" :class="{ wide: !needsCity }">
				{{ t('iw.shop.state') }}
				<select v-model.number="state" name="state" class="iw-input" required :disabled="loading" :aria-invalid="submitted && !state" @change="load('state')">
					<option :value="0" disabled>{{ t('iw.shop.chooseRegion') }}</option>
					<option v-for="item in states" :key="item.id" :value="item.id">{{ item.name }}</option>
				</select>
			</label>
			<label v-if="needsCity" class="iw-field">
				{{ t('iw.shop.city') }}
				<select v-model.number="city" name="city" class="iw-input" required :disabled="loading" :aria-invalid="submitted && !city">
					<option :value="0" disabled>{{ t('iw.shop.chooseRegion') }}</option>
					<option v-for="item in cities" :key="item.id" :value="item.id">{{ item.name }}</option>
				</select>
			</label>
			<p v-if="areaError" role="alert" class="wide iw-error">
				{{ t('iw.shop.areaUnavailable') }} <IwButton variant="link" @click="load()">
					{{ t('travel.common.retry') }}
				</IwButton>
			</p>
			<IwInput v-for="f in fields" :key="f.key" v-model="values[f.key]" :label="f.key === 'mobile' ? `${t('iw.shop.mobile')} ${phone}` : f.key === 'email' ? t('iw.email') : t(`iw.shop.${f.label}`)" :name="f.key" :autocomplete="f.autocomplete" :maxlength="f.max" :type="f.key === 'email' ? 'email' : f.key === 'mobile' ? 'tel' : 'text'" required :error="submitted ? errors[f.key] : ''" />
		</div>
		<label class="iw-choice"><input v-model="makeDefault" type="checkbox"> {{ t('iw.shop.makeDefault') }}</label>
		<p v-if="submitted && (!country || !state || (needsCity && !city))" role="alert" class="iw-error">
			{{ t('iw.shop.required') }}
		</p>
		<p v-if="failed" role="alert" class="iw-error">
			{{ t('iw.member.actionError') }}
		</p>
		<IwButton type="submit" :disabled="loading || areaError" :loading="busy">
			{{ t('iw.shop.saveAddress') }}
		</IwButton>
	</form>
</template>

<style scoped>
.fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
.wide { grid-column:1/-1; }
@media (max-width:720px) { .fields { grid-template-columns:minmax(0,1fr); } }
</style>
