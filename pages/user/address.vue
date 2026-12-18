<script setup lang="ts">
import AddressList from './checkout/components/AddressList.vue'

defineOptions({ name: 'DeliveryAddresses' })
definePageMeta({ layout: 'travel', title: 'DeliveryAddresses' })
const { t } = useI18n()
useSEO({ title: t('iw.shop.address'), noIndex: true })
</script>

<template>
	<IwAccount :title="t('iw.shop.address')" :back="$path('/user')">
		<AddressList />
	</IwAccount>
</template>
