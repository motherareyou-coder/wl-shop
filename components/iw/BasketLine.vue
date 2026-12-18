<script setup lang="ts">
import type { Offer } from '~/pages/user/cart/utils'

defineOptions({ name: 'IwBasketLine' })
const props = defineProps<{ item: Offer, price?: number, editable?: boolean, unavailable?: boolean, busy?: boolean }>()
const emit = defineEmits<{ select: [selected: boolean], quantity: [n: number], remove: [] }>()
const name = computed(() => props.item.spu?.name || props.item.spuName || props.item.name)
const photo = computed(() => props.item.sku?.picUrl || props.item.spu?.picUrl || props.item.picUrl)
const amount = computed(() => props.price ?? props.item.sku?.price ?? props.item.price)
const { t } = useI18n()
</script>

<template>
	<article class="line">
		<label v-if="editable" class="select">
			<input type="checkbox" :checked="item.selected && !unavailable" :disabled="busy || unavailable" :aria-label="t('iw.shop.select', { name })" @change="emit('select', ($event.target as HTMLInputElement).checked)">
		</label>
		<NuxtLink class="product" :to="$path(`/product/${item.spu?.id || item.spuId}`)">
			<img v-if="photo" :src="photo" alt="" width="96" height="96" loading="lazy">
			<div>
				<strong>{{ name }}</strong>
				<p class="booking-meta">
					{{ item.sku?.properties?.map(p => p.valueName).join(' · ') }}
				</p>
				<p v-if="unavailable" class="iw-error">
					{{ t('iw.shop.unavailable') }}
				</p>
				<p v-else-if="amount != null" class="booking-meta">
					<ProductPrice :data="amount" plain /> × {{ item.count }}
				</p>
			</div>
		</NuxtLink>
		<strong v-if="amount != null && !unavailable"><ProductPrice :data="amount * item.count" plain /></strong>
		<div v-if="editable" class="booking-row controls">
			<IwQuantity v-if="!unavailable" :model-value="item.count" :max="item.sku?.stock" :disabled="busy" @update:model-value="emit('quantity', $event)" />
			<IwButton variant="link" :disabled="busy" @click="emit('remove')">
				{{ t('iw.shop.remove') }}
			</IwButton>
		</div>
	</article>
</template>

<style scoped>
.line { display:flex; flex-wrap:wrap; align-items:center; gap:12px; }
.line + .line { border-top:1px solid var(--iw-border); padding-top:20px; }
.select { display:grid; place-items:center; flex:0 0 44px; min-height:44px; cursor:pointer; }
input { width:20px; height:20px; accent-color:var(--iw-brand); }
.product { display:flex; align-items:center; gap:16px; min-width:0; flex:1 1 210px; color:inherit; }
.product:hover { color:var(--iw-brand); }
img { width:88px; height:88px; flex:none; object-fit:contain; background:var(--iw-paper); border-radius:var(--iw-r-control); }
.controls { width:100%; padding-left:56px; }
@media (max-width:720px) {
	.line { gap:8px; }
	.select { flex-basis:32px; }
	img { width:60px; height:60px; }
	.product { flex:1 1 150px; gap:10px; }
	.line > strong { margin-left:auto; }
	.controls { padding:0; }
}
</style>
