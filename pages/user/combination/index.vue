<script setup lang="ts">
import type { CombinationRecord } from '~/types'
import UserGroup from './components/UserGroup.vue'

defineOptions({ name: 'GroupOrders' })
definePageMeta({ layout: 'travel', title: 'GroupOrders' })
const { t } = useI18n()
useSEO({ title: t('iw.member.group'), noIndex: true })
const route = useRoute()
const { page, show } = useShopPage()
const dayjs = useDayjs()
const filters = computed(() => ['forming', 'formed', 'missed'].map((key, i) => ({ key: String(i), label: t(`iw.shop.${key}`) })))
const status = computed(() => ['1', '2'].includes(String(route.query.status)) ? String(route.query.status) : '0')
const { data: result, pending, error, refresh } = await useAPI<CombinationRecord[] | { list: CombinationRecord[], total: number }>('promotion/combination-record/get-head-list', { params: computed(() => ({ pageNo: page.value, pageSize: 10, status: Number(status.value) })), transform: rows => rows || [] })
const data = computed(() => Array.isArray(result.value) ? { list: result.value, total: result.value.length } : result.value)
</script>

<template>
	<IwAccount :title="t('iw.member.group')" :back="$path('/user')">
		<div class="booking-stack">
			<IwChoices :model-value="status" :label="t('iw.member.group')" :items="filters" tabs @update:model-value="show(1, { status: $event })" />
			<IwRecords :data="data" :page="page" :pending="pending" :error="!!error" :empty="t('iw.shop.noGroups')" @retry="refresh()" @change="show">
				<article v-for="row in data?.list" :key="row.id" class="iw-panel booking-row">
					<img v-if="row.picUrl" width="92" height="92" :src="row.picUrl" alt="">
					<div class="info">
						<h2 class="iw-title">
							{{ row.spuName }}
						</h2>
						<strong><ProductPrice :data="row.combinationPrice" plain /></strong>
						<p v-if="row.status === 0 && row.expireTime" class="booking-meta">
							{{ t('iw.shop.expires', { date: dayjs(row.expireTime).format('D MMM YYYY · HH:mm') }) }}
						</p>
					</div>
					<div>
						<UserGroup :id="row.id" />
						<p v-if="row.status === 0 && row.userCount < row.userSize" class="booking-meta">
							{{ t('iw.shop.needed', { n: row.userSize - row.userCount }) }}
						</p>
					</div>
					<IwButton v-if="row.orderId" :to="$path(`/user/orderview/${row.orderId}`)" variant="link" arrow>
						{{ t('iw.member.details') }}
					</IwButton>
				</article>
			</IwRecords>
		</div>
	</IwAccount>
</template>

<style scoped>
.info { flex:1 1 240px; }
img { border-radius:var(--iw-r-control); object-fit:cover; }
</style>
