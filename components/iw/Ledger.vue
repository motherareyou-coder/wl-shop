<script setup lang="ts">
import type { ExperienceRecord, PayWalletTransaction, PointRecord } from '~/types'

defineOptions({ name: 'IwLedger' })
const props = defineProps<{ kind: 'wallet' | 'points' | 'level' }>()
const { t } = useI18n()
const dayjs = useDayjs()
const route = useRoute()
const { page, show } = useShopPage()
const filter = computed(() => ['1', '2'].includes(String(route.query.flow)) ? String(route.query.flow) : '0')
const from = ref(String(route.query.from || ''))
const to = ref(String(route.query.to || ''))
const rangeError = computed(() => !!from.value && !!to.value && from.value > to.value)
const filters = computed(() => (props.kind === 'wallet' ? ['all', 'credits', 'debits'] : ['all', 'earned', 'spent']).map((key, i) => ({ key: String(i), label: t(`iw.shop.${key}`) })))
const urls = { wallet: 'pay/wallet-transaction/page', points: 'member/point/record/page', level: 'member/experience-record/page' }
type Entry = (PayWalletTransaction | PointRecord | ExperienceRecord) & { id?: number, title?: string, description?: string, price?: number, currency?: string | null, point?: number, experience?: number }
const { data, pending, error, refresh } = await useShopRecords<Entry>(urls[props.kind], () => {
	const params: Record<string, unknown> = { pageNo: page.value, pageSize: 10 }
	if (props.kind !== 'level') {
		if (filter.value !== '0') {
			if (props.kind === 'wallet')
				params.type = Number(filter.value)
			else
				params.addStatus = filter.value === '1'
		}
		if (route.query.from && route.query.to)
			params.createTime = [`${route.query.from} 00:00:00`, `${route.query.to} 23:59:59`]
	}
	return params
})
function dates(clear = false) {
	if (clear)
		from.value = to.value = ''
	if (!rangeError.value)
		show(1, { from: from.value || undefined, to: to.value || undefined })
}
</script>

<template>
	<section class="booking-stack">
		<h2 class="iw-title">
			{{ t(kind === 'level' ? 'iw.shop.xp' : 'iw.shop.activity') }}
		</h2>
		<template v-if="kind !== 'level'">
			<IwChoices :model-value="filter" :items="filters" :label="t('iw.shop.activity')" @update:model-value="show(1, { flow: $event })" />
			<form @submit.prevent="dates()">
				<IwInput v-model="from" name="from" type="date" :label="t('iw.shop.from')" :required="!!to" />
				<IwInput v-model="to" name="to" type="date" :label="t('iw.shop.to')" :required="!!from" />
				<div class="booking-actions">
					<IwButton type="submit" variant="outline">
						{{ t('iw.shop.searchDates') }}
					</IwButton>
					<IwButton variant="link" @click="dates(true)">
						{{ t('iw.shop.reset') }}
					</IwButton>
				</div>
			</form>
			<p v-if="rangeError" class="iw-error" role="alert">
				{{ t('iw.shop.range') }}
			</p>
		</template>
		<IwRecords :pending="pending" :error="!!error" :data="data" :page="page" :empty="t('iw.shop.noRecords')" @retry="refresh()" @change="show">
			<div class="iw-panel">
				<div v-for="(row, index) in data?.list" :key="row.id || index" class="booking-row entry">
					<div>
						<strong>{{ row.title || t('iw.shop.activity') }}</strong>
						<p v-if="row.description" class="booking-meta">
							{{ row.description }}
						</p>
						<p class="booking-meta">
							{{ dayjs(row.createTime).format('D MMM YYYY · HH:mm') }}
						</p>
					</div>
					<strong v-if="kind === 'wallet' && row.price != null" :class="{ positive: row.price > 0 }">{{ row.price < 0 ? '−' : '+' }}<ProductPrice :data="Math.abs(row.price)" :currency="row.currency ?? null" plain /></strong>
					<strong v-else :class="{ positive: (row.point ?? row.experience ?? 0) > 0 }">{{ row.point ?? row.experience }}</strong>
				</div>
			</div>
		</IwRecords>
	</section>
</template>

<style scoped>
form { display: flex; gap: 12px 16px; flex-wrap: wrap; align-items: end; }
form > .iw-field { flex: 0 1 210px; min-width: 0; }
.entry + .entry { border-top: 1px solid var(--iw-border); padding-top: 18px; margin-top: 18px; }
.positive { color: var(--iw-brand); }
@media (max-width:720px) {
	form > .iw-field { flex: 1 1 150px; }
	form .booking-actions { width: 100%; }
}
</style>
