<script setup lang="ts">
import type { Coupon } from '~/types'

defineOptions({ name: 'IwClaimCoupon' })
const props = defineProps<{ item: Coupon }>()
const emit = defineEmits<{ claimed: [] }>()
const user = useUserStore()
const route = useRoute()
const router = useRouter()
const path = useLocalePath()
const busy = ref(false)
const claimed = ref(false)
const failed = ref(false)
async function claim() {
	if (busy.value)
		return
	if (!user.id)
		return router.push({ path: path('/login'), query: { redirect: route.fullPath } })
	if (!props.item.canTake || claimed.value) {
		const query = props.item.productScope === 1 ? {} : { productScope: String(props.item.productScope), productScopeValues: props.item.productScopeValues?.join(',') }
		return router.push({ path: path('/product-list'), query })
	}
	busy.value = true
	failed.value = false
	try {
		await $api('promotion/coupon/take', { method: 'post', body: { templateId: props.item.id } })
		claimed.value = true
		emit('claimed')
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
	<IwCoupon :coupon="item">
		<div>
			<p v-if="claimed" class="booking-meta" role="status">
				{{ $t('iw.shop.claimed') }}
			</p>
			<p v-if="failed" role="alert" class="iw-error">
				{{ $t('iw.member.actionError') }}
			</p>
			<IwButton :loading="busy" variant="outline" @click="claim">
				{{ $t(item.canTake && !claimed ? 'iw.shop.claim' : 'iw.shop.use') }}
			</IwButton>
		</div>
	</IwCoupon>
</template>
