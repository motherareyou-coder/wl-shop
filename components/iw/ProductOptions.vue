<script setup lang="ts">
import type { ProductDetail } from '~/types'

defineOptions({ name: 'IwProductOptions' })
const props = defineProps<{ id: number }>()
const emit = defineEmits<{ added: [] }>()
const { t } = useI18n()
const cart = useCartStore()
const { data, pending, error, refresh } = await useMemberRecord<ProductDetail>('product/spu/get-detail', props.id)
const product = computed(() => data.value?.record)
const chosen = ref('')
const quantity = ref(1)
const sku = computed(() => product.value?.skus?.find(item => String(item.id) === chosen.value))
watch(product, (value) => {
	const first = value?.skus?.find(item => item.stock > 0)
	chosen.value = first ? String(first.id) : ''
}, { immediate: true })
watch(chosen, () => {
	quantity.value = 1
})
const busy = ref(false)
const failed = ref(false)
async function add() {
	if (busy.value || !product.value || !sku.value || sku.value.stock < quantity.value)
		return
	busy.value = true
	failed.value = false
	try {
		await cart.addCart(product.value, sku.value, quantity.value)
		emit('added')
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
	<IwLoadState :pending="pending" :error="!!error" :missing="!product" @retry="refresh()">
		<div v-if="product && sku" class="booking-stack">
			<div class="booking-row">
				<img v-if="sku.picUrl || product.picUrl" :src="sku.picUrl || product.picUrl" width="108" height="108" :alt="product.name">
				<strong class="iw-title"><ProductPrice :data="sku.price * quantity" plain /></strong>
			</div>
			<label v-if="product.skus.length > 1 || sku.properties?.length" class="iw-field">{{ t('iw.shop.option') }}
				<select v-model="chosen" name="variant" class="iw-input">
					<option v-for="item in product.skus" :key="item.id" :value="String(item.id)" :disabled="!item.stock">{{ item.properties?.map(p => p.valueName).join(' · ') || product.name }}</option>
				</select>
			</label>
			<div class="booking-row">
				{{ t('iw.shop.qty') }}<IwQuantity v-model="quantity" :max="sku.stock" :disabled="busy" />
			</div>
			<p v-if="failed" class="iw-error" role="alert">
				{{ t('iw.member.actionError') }}
			</p>
			<IwButton :loading="busy" @click="add">
				{{ t('iw.shop.add') }}
			</IwButton>
		</div>
		<p v-else>
			{{ t('iw.shop.noOptions') }}
		</p>
	</IwLoadState>
</template>

<style scoped>
img { object-fit:contain; border-radius:var(--iw-r-control); }
</style>
