<script setup lang="ts">
import Mobile from './components/Mobile.vue'
import PC from './components/PC.vue'

defineOptions({ name: 'CouponCache' })
const route = useRoute()
const { domain } = useRuntimeConfig().public
definePageMeta({
	name: 'CouponCache',
	title: 'Coupons',
	showBread: true,
})
useHead({
	link: [{ rel: 'canonical', href: `${domain}${route.path}` }],
	title: `${$t('Coupons')}`,
})

const appStore = useAppStore()
</script>

<template>
	<component
		:is="{ pc: PC, mobile: Mobile }[appStore.deviceType as string]"
	/>
</template>
