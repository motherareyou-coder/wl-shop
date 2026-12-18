<script setup lang="ts">
import type { Activity } from '~/types'

defineOptions({ name: 'IwProductCard' })
const props = defineProps<{ id: number, name: string, photo?: string, price?: number, marketPrice?: number, catalogue?: boolean, saved?: boolean, stock?: number }>()
defineEmits<{ remove: [] }>()
const { t } = useI18n()
const { data } = await useAPI<Activity[]>('promotion/activity/list-by-spu-id', { params: { spuId: props.id }, immediate: !!props.catalogue, transform: rows => rows || [] })
const open = ref(false)
const added = ref(false)
const broken = ref(false)
</script>

<template>
	<article class="product">
		<NuxtLink :to="$path(`/product/${id}`)" class="cover">
			<div class="image">
				<img v-if="photo && !broken" :src="photo" width="440" height="440" loading="lazy" alt="" @error="broken = true">
				<IwIcon v-else name="case" />
				<span v-if="stock === 0" class="booking-status">{{ t('iw.shop.unavailable') }}</span>
				<span v-else-if="marketPrice && price != null && marketPrice > price" class="booking-status">{{ t('iw.shop.discount', { n: Math.round(100 * (1 - price / marketPrice)) }) }}</span>
			</div>
			<h2>{{ name }}</h2>
			<p v-if="catalogue && data?.length" class="booking-meta">
				{{ data.map(row => row.name).filter(Boolean).join(' · ') }}
			</p>
		</NuxtLink>
		<p v-if="price != null" class="cost">
			<strong><ProductPrice :data="price" plain /></strong>
			<del v-if="marketPrice && marketPrice > price"><ProductPrice :data="marketPrice" plain /></del>
		</p>
		<IwButton v-if="saved" variant="link" @click="$emit('remove')">
			{{ t('iw.shop.remove') }}
		</IwButton>
		<IwButton v-else-if="added" variant="link" arrow :to="$path('/user/cart')">
			{{ t('iw.shop.viewCart') }}
		</IwButton>
		<IwButton v-else variant="outline" :disabled="stock === 0" @click="open = true">
			{{ t('iw.shop.add') }}
		</IwButton>
		<IwDialog v-model="open" :title="name">
			<IwProductOptions v-if="open" :id="id" @added="added = true;open = false" />
		</IwDialog>
	</article>
</template>

<style scoped>
.product { display:flex; flex-direction:column; gap:12px; align-items:start; min-width:0; }
.cover { color:inherit; width:100%; }
.image { position:relative; aspect-ratio:1; display:grid; place-items:center; background:var(--iw-mist); overflow:hidden; border-radius:var(--iw-r-card); }
img { width:100%; height:100%; min-height:0; object-fit:cover; transition:transform var(--iw-slow) var(--iw-ease); }
.image .ic { color:var(--iw-brand); width:40px; height:40px; }
.cover:hover img { transform:scale(1.035); }
.booking-status { position:absolute; inset:12px auto auto 12px; }
h2 { margin-top:14px; font-weight:var(--iw-bold); font-size:var(--iw-lead); line-height:1.4; }
.cost { display:flex; align-items:baseline; gap:8px; flex-wrap:wrap; margin-top:auto; }
strong { color:var(--iw-brand); }
del { color:var(--iw-muted); font-size:var(--iw-small); }
@media (max-width:720px) {
	h2 { font-size:var(--iw-body); }
	.product > .iw-action { width:100%; padding-inline:6px; font-size:var(--iw-small); }
	.booking-status { inset:6px auto auto 6px; }
}
</style>
