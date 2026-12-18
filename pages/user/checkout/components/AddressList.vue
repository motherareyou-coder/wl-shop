<script setup lang="ts">
import type { Address } from '~/types'
import AddressForm from './AddressForm.vue'

defineOptions({ name: 'CheckoutAddressList' })
const props = defineProps<{ isCheckout?: boolean }>()
const selected = defineModel<Address>()
const { t } = useI18n()
const { data, pending, error, refresh } = await useAPI<Address[]>('member/address/list', { transform: rows => rows || [] })
const open = ref(false)
const removing = ref(false)
const editing = ref<Address>()
const busy = ref(false)
const failed = ref(false)
const preferred = ref<number>()
watch(data, (rows) => {
	if (props.isCheckout) {
		selected.value = rows?.find(row => row.id === (preferred.value || selected.value?.id)) || rows?.find(row => row.defaultStatus) || rows?.[0]
		preferred.value = undefined
	}
}, { immediate: true })
function edit(address?: Address) {
	editing.value = address
	open.value = true
}
async function saved(id?: number) {
	open.value = false
	preferred.value = id
	await refresh()
}
async function remove() {
	if (!editing.value)
		return
	await $api('member/address/delete', { method: 'delete', params: { id: editing.value.id } })
	await refresh()
}
async function setDefault(address: Address) {
	if (busy.value)
		return
	busy.value = true
	failed.value = false
	const keys = ['id', 'name', 'mobile', 'stateId', 'cityId', 'areaId', 'detailAddress', 'lastName', 'postCode', 'houseNumber', 'countryId', 'countryPhoneCode', 'detailAddress2', 'email']
	try {
		await $api('member/address/update', { method: 'put', body: { ...Object.fromEntries(keys.map(key => [key, address[key]])), defaultStatus: true } })
		await refresh()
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
	<div class="booking-stack">
		<div class="booking-row">
			<h2 v-if="isCheckout" class="iw-title">
				{{ t('iw.shop.yourAddress') }}
			</h2>
			<IwButton variant="outline" @click="edit()">
				<IwIcon name="plus" />{{ t('iw.shop.newAddress') }}
			</IwButton>
		</div>
		<IwLoadState :pending="pending" :error="!!error" @retry="refresh()">
			<div v-if="data?.length" class="addresses" :class="{ checkout: isCheckout }">
				<div v-for="address in data" :key="address.id" class="iw-panel booking-stack" :class="{ current: isCheckout && selected?.id === address.id }">
					<div class="booking-row">
						<label>
							<input v-if="isCheckout" v-model="selected" type="radio" name="address" :value="address">
							<strong>{{ address.name }} {{ address.lastName }}</strong>
						</label>
						<span v-if="address.defaultStatus" class="booking-status">{{ t('iw.shop.default') }}</span>
					</div>
					<div>
						<p>{{ [address.houseNumber, address.detailAddress, address.detailAddress2, address.areaName, address.postCode].filter(Boolean).join(', ') }}</p>
						<p class="booking-meta">
							{{ address.countryPhoneCode }} {{ address.mobile }}
						</p>
					</div>
					<div class="booking-actions">
						<IwButton variant="link" @click="edit(address)">
							{{ t('iw.shop.edit') }}
						</IwButton>
						<IwButton v-if="!address.defaultStatus" variant="link" :disabled="busy" @click="setDefault(address)">
							{{ t('iw.shop.makeDefault') }}
						</IwButton>
						<IwButton class="booking-danger" variant="link" @click="editing = address;removing = true">
							{{ t('iw.shop.delete') }}
						</IwButton>
					</div>
				</div>
			</div>
			<p v-else class="iw-panel">
				{{ t('iw.shop.emptyAddress') }}
			</p>
			<p v-if="failed" role="alert" class="iw-error">
				{{ t('iw.member.actionError') }}
			</p>
		</IwLoadState>
		<IwDialog v-model="open" :title="t(editing ? 'iw.shop.editAddress' : 'iw.shop.newAddress')">
			<AddressForm v-if="open" :address="editing" @saved="saved" />
		</IwDialog>
		<IwShopConfirm v-model="removing" :title="t('iw.shop.deleteAddress')" :label="t('iw.shop.delete')" :action="remove">
			<p>{{ editing?.name }} {{ editing?.lastName }} · {{ editing?.detailAddress }}</p>
		</IwShopConfirm>
	</div>
</template>

<style scoped>
.addresses { display:grid; gap:var(--iw-gutter); grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr)); }
.checkout { grid-template-columns:minmax(0,1fr); gap:12px; }
.current { border-color:var(--iw-brand); background:var(--iw-mist); }
label { display:flex; align-items:center; gap:12px; }
.checkout label { min-height:var(--iw-target); cursor:pointer; flex:1; }
input { width:20px; height:20px; accent-color:var(--iw-brand); }
.booking-actions { align-self:end; }
</style>
