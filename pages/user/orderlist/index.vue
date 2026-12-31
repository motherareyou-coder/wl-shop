<script setup lang="ts">
import type { OrderDetail } from '~/types'
import { STORE_CURRENCY } from '~/utils/money'
import { getQueryFromStatusType, getStatusText, statusOptions } from './utils'

defineOptions({ name: 'OrderListCache' })
definePageMeta({ name: 'OrderListCache', title: 'OrderList', layout: 'travel' })
const { t } = useI18n()
useSEO({ title: t('OrderList'), noIndex: true })
const route = useRoute()
const router = useRouter()
const dayjs = useDayjs()
const items = computed(() => statusOptions.map(item => ({ key: String(item.value), label: t(item.label) })))
const type = computed(() => {
	const raw = Number(route.query.type ?? -1)
	const aliases: Record<number, number> = { 10: 1, 20: 2, 30: 3, 40: 5 }
	return aliases[raw] ?? statusOptions.find(option => option.value === raw)?.value ?? -1
})
const page = computed(() => Number.isSafeInteger(Number(route.query.page)) ? Math.max(1, Number(route.query.page)) : 1)
const pageSize = 30
const params = computed(() => ({ pageNo: page.value, pageSize, ...getQueryFromStatusType(type.value) }))
const { data, pending, error, refresh } = await useAPI<{ list: OrderDetail[], total: number }>('trade/order/page', { params })
function show(key: string, next = 1) {
	router.replace({ query: { ...route.query, type: key, page: next > 1 ? String(next) : undefined } })
}
</script>

<template>
	<IwAccount :title="t('iw.member.shop')" :back="$path('/user')">
		<template #actions>
			<IwButton variant="outline" arrow :to="$path('/user/aftersale')">
				{{ t('iw.member.returns') }}
			</IwButton>
		</template>
		<div class="booking-stack">
			<IwChoices :model-value="String(type)" :items="items" :label="t('iw.member.shop')" @update:model-value="show" />
			<IwLoadState :pending="pending" :error="!!error" @retry="refresh()">
				<template v-if="data?.list?.length">
					<article v-for="order in data.list" :key="order.id" class="iw-panel booking-stack">
						<div class="booking-row">
							<h2 class="iw-title">
								{{ order.no || `#${order.id}` }}
							</h2>
							<span class="booking-status">{{ t(getStatusText(order)) }}</span>
						</div>
						<p v-if="order.createTime" class="booking-meta">
							{{ dayjs(order.createTime).format('D MMM YYYY') }}
						</p>
						<IwShopItem v-for="item in order.items" :key="item.id" :item="item" :currency="order.currency" />
						<div class="booking-row booking-total">
							<p>{{ t('iw.member.total') }} <strong><ProductPrice :currency="order.currency ?? null" :data="order.payPrice" plain /></strong></p>
							<div class="booking-actions">
								<IwButton v-if="order.status === 0 && order.currency === STORE_CURRENCY" :to="`${$path('/user/checkout')}?orderId=${order.id}`">
									{{ t('iw.member.checkout') }}
								</IwButton>
								<IwButton variant="link" arrow :to="$path(`/user/orderview/${order.id}`)">
									{{ t('iw.member.details') }}
								</IwButton>
							</div>
						</div>
					</article>
				</template>
				<IwEmptyList v-else :title="t('iw.member.emptyShop')" :to="$path('/user')" :action="t('iw.member.account')" />
				<IwPager :page="page" :count="Math.ceil((data?.total || 0) / pageSize)" @change="show(String(type), $event)" />
			</IwLoadState>
		</div>
	</IwAccount>
</template>
