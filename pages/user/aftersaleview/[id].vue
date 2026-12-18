<script setup lang="ts">
import type { AfterSale, AfterSaleLog } from '~/types'

defineOptions({ name: 'AfterSaleDetails' })
definePageMeta({ layout: 'travel', title: 'AfterSale Detail' })
const { t } = useI18n()
useSEO({ title: t('iw.shop.returnStatus'), noIndex: true })
const id = Number(useRoute().params.id)
const dayjs = useDayjs()
const [detail, logs, carriers] = await Promise.all([
	useMemberRecord<AfterSale>('trade/after-sale/get', id),
	useAPI<AfterSaleLog[]>('trade/after-sale-log/list', { params: { afterSaleId: id }, transform: rows => rows || [] }),
	useAPI<{ id: number, name: string }[]>('trade/delivery/express/list', { transform: rows => rows || [] }),
])
const item = computed(() => detail.data.value?.record)
const tracking = ref('')
const carrier = ref(0)
const busy = ref(false)
const failed = ref(false)
async function reload() {
	await Promise.all([detail.refresh(), logs.refresh()])
}
async function deliver() {
	if (busy.value || !carrier.value || !tracking.value.trim() || item.value?.status !== 20 || item.value.logisticsNo)
		return
	failed.value = false
	busy.value = true
	try {
		await $api('trade/after-sale/delivery', { method: 'put', body: { id, logisticsId: carrier.value, logisticsNo: tracking.value.trim() } })
		await reload()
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
	<IwAccount :title="t('iw.shop.returnStatus')" :back="$path('/user/aftersale')" :back-label="t('iw.shop.returns')">
		<IwLoadState :pending="detail.pending.value" :error="!!detail.error.value" :missing="!item" @retry="reload">
			<div v-if="item" class="booking-columns">
				<IwReturnItem :item="item" details @changed="reload" />
				<aside class="booking-stack">
					<section v-if="item.status === 20 && !item.logisticsNo" class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('iw.shop.deliveryInfo') }}
						</h2>
						<IwLoadState :pending="carriers.pending.value" :error="!!carriers.error.value" @retry="carriers.refresh()">
							<form v-if="carriers.data.value?.length" class="booking-stack" @submit.prevent="deliver">
								<label class="iw-field">{{ t('iw.shop.carrier') }}
									<select v-model.number="carrier" name="carrier" class="iw-input" required>
										<option :value="0" disabled>{{ t('iw.shop.choose') }}</option>
										<option v-for="row in carriers.data.value" :key="row.id" :value="row.id">{{ row.name }}</option>
									</select>
								</label>
								<IwInput v-model="tracking" name="tracking" :label="t('iw.shop.tracking')" required />
								<p v-if="failed" role="alert" class="iw-error">
									{{ t('iw.member.actionError') }}
								</p>
								<IwButton type="submit" :disabled="!carrier || !tracking.trim()" :loading="busy">
									{{ t('iw.shop.track') }}
								</IwButton>
							</form>
							<p v-else>
								{{ t('iw.shop.noCarrier') }}
							</p>
						</IwLoadState>
					</section>
					<section class="iw-panel booking-stack">
						<h2 class="iw-title">
							{{ t('iw.shop.timeline') }}
						</h2>
						<IwLoadState :pending="logs.pending.value" :error="!!logs.error.value" @retry="logs.refresh()">
							<p v-if="!logs.data.value?.length" class="booking-meta">
								{{ t('iw.shop.noRecords') }}
							</p>
							<div v-for="log in logs.data.value" :key="log.id">
								<p class="booking-meta">
									{{ dayjs(log.createTime).format('D MMM YYYY · HH:mm') }}
								</p>
								<p>{{ log.content }}</p>
							</div>
						</IwLoadState>
					</section>
				</aside>
			</div>
		</IwLoadState>
	</IwAccount>
</template>
