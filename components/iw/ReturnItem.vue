<script setup lang="ts">
import type { AfterSale } from '~/types'

defineOptions({ name: 'IwReturnItem' })
const props = defineProps<{ item: AfterSale, details?: boolean }>()
const emit = defineEmits<{ changed: [] }>()
const { t } = useI18n()
const dayjs = useDayjs()
const statuses: Record<number, string> = { 10: 'pending', 20: 'approved', 30: 'shipped', 40: 'processing', 50: 'refunded', 61: 'cancelled', 62: 'declined', 63: 'refused' }
const cancel = ref(false)
async function withdraw() {
	await $api('trade/after-sale/cancel', { method: 'delete', params: { id: props.item.id } })
	emit('changed')
}
</script>

<template>
	<article class="iw-panel booking-stack">
		<div class="booking-row">
			<h2 class="iw-title">
				{{ item.no || t('iw.shop.requestId', { no: item.id }) }}
			</h2>
			<p v-if="item.createTime" class="booking-meta">
				{{ dayjs(item.createTime).format('D MMM YYYY') }}
			</p>
		</div>
		<div><span class="booking-status">{{ statuses[item.status] ? t(`iw.shop.${statuses[item.status]}`) : t('iw.shop.returnStatus') }}</span></div>
		<p v-if="item.auditReason || item.receiveReason" class="booking-copy">
			{{ item.auditReason || item.receiveReason }}
		</p>
		<NuxtLink :to="$path(`/product/${item.spuId}`)" class="product">
			<img v-if="item.picUrl" :src="item.picUrl" alt="" width="72" height="72" loading="lazy">
			<div>
				<strong>{{ item.spuName }}</strong><p class="booking-meta">
					{{ item.properties?.map(p => p.valueName).join(' · ') }} × {{ item.count }}
				</p>
			</div>
		</NuxtLink>
		<IwFacts
			v-if="details" :items="[
				{ label: t('iw.shop.method'), value: t(item.way === 20 ? 'iw.shop.withReturn' : 'iw.shop.refundOnly') },
				{ label: t('iw.shop.returnReason'), value: item.applyReason },
				{ label: t('iw.shop.tracking'), value: item.logisticsNo },
				{ label: t('iw.member.refund'), value: item.refundTime ? dayjs(item.refundTime).format('D MMM YYYY') : '' },
			]"
		/>
		<p v-if="details && item.applyDescription" class="booking-copy">
			{{ item.applyDescription }}
		</p>
		<div v-if="details && item.applyPicUrls?.length" class="booking-actions">
			<img v-for="url in item.applyPicUrls" :key="url" :src="url" :alt="item.spuName" width="92" height="92" loading="lazy">
		</div>
		<div v-if="item.refundPrice != null" class="booking-row booking-total">
			<span>{{ t('iw.member.refund') }}</span><strong><ProductPrice :data="item.refundPrice" :currency="item.currency ?? null" plain /></strong>
		</div>
		<div class="booking-row">
			<IwButton v-if="!details" :to="$path(`/user/aftersaleview/${item.id}`)" variant="outline" arrow>
				{{ t('iw.member.details') }}
			</IwButton>
			<IwButton v-else :to="$path(`/user/orderview/${item.orderId}`)" variant="link" arrow>
				{{ t('iw.shop.orderReference', { no: item.orderNo || item.orderId }) }}
			</IwButton>
			<IwButton v-if="[10, 20, 30].includes(item.status)" variant="link" class="booking-danger" @click="cancel = true">
				{{ t('iw.shop.withdraw') }}
			</IwButton>
		</div>
		<IwShopConfirm v-model="cancel" :title="t('iw.shop.confirmWithdraw')" :label="t('iw.shop.withdraw')" :action="withdraw" />
	</article>
</template>

<style scoped>
.product { display:flex; gap:16px; align-items:center; color:inherit; }
img { object-fit:contain; border-radius:var(--iw-r-control); }
</style>
