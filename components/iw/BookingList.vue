<script setup lang="ts">
import { flattenCategories } from '~/composables/useGuideApi'
import { categoryPhotoForText, destinationCategories } from '~/config/destinations'
import type { BookingRow, BookingTab } from '~/types/travel'
import { bookingAmount } from '~/utils/money'

defineOptions({ name: 'IwBookingList' })
const props = defineProps<{ tab: BookingTab, page: number }>()
defineEmits<{ change: [page: number] }>()
const { t } = useI18n()
const { date, period, status, category } = useBookingLabels()
const routes = {
	travel: ['inquiry/my-list', 'travel', 'emptyTravel'],
	escort: ['escort-inquiry/my-page', 'escort', 'emptyEscort'],
	preorder: ['pre-order/my-page', 'preorder', 'emptyPreorder'],
	order: ['order/my-page', 'travel-order', 'emptyOrder'],
}
const [endpoint, route, empty] = routes[props.tab]
const pageSize = 20
const host = props.tab === 'escort'
const inquiry = props.tab === 'travel' || host
const { data, pending, error, refresh } = await useAPI<BookingRow[] | { list: BookingRow[], total: number }>(`travel/${endpoint}`, {
	params: props.tab === 'travel' ? {} : { pageNo: props.page, pageSize },
})
const records = computed(() => Array.isArray(data.value) ? data.value : data.value?.list || [])
const count = computed(() => Array.isArray(data.value) ? 1 : Math.ceil((data.value?.total || 0) / pageSize))
const mounted = ref(false)
onMounted(() => {
	mounted.value = true
})
// 记录的目的地底图：文字里出现了哪个目的地分类的名称，就用后台里该分类的封面图。
// 分类树页头已经取好（缓存键 guide-categories），这里只读缓存、不再发起请求
const { data: categoryTree } = useNuxtData<any[]>('guide-categories')
const destinations = computed(() => destinationCategories(flattenCategories(categoryTree.value)))
function photo(name?: string) {
	return categoryPhotoForText(destinations.value, name)
}
</script>

<template>
	<IwLoadState :pending="pending" :error="!!error" @retry="refresh()">
		<div v-if="records.length" class="list">
			<NuxtLink v-for="row in records" :key="row.id" :to="$path(`/user/${route}/${row.id}`)" class="iw-panel booking">
				<div class="symbol" aria-hidden="true">
					<TripPhoto v-if="mounted && photo(row.destination)" :src="photo(row.destination)!" sizes="104px" alt="">
						<IwIcon :name="host ? 'person' : 'route'" />
					</TripPhoto>
					<IwIcon v-else :name="inquiry ? host ? 'person' : 'route' : 'case'" />
				</div>
				<div class="summary">
					<p class="meta">
						{{ row.no || row.orderNo || t('iw.member.request', { id: row.id }) }}<span v-if="date(row.createTime)"> · {{ t('iw.member.submitted', { date: date(row.createTime) }) }}</span>
					</p>
					<h2 class="iw-title">
						{{ row.destination || row.itinerarySummary || category(row.orderType) || t(`iw.member.${tab}`) }}
					</h2>
					<p v-if="inquiry" class="info">
						<IwIcon name="calendar" /> {{ period(row.startDate, row.endDate) }}
						<span v-if="row.travelerCount">{{ row.travelerCount === 1 ? t('iw.member.solo') : t('iw.member.travellers', { n: row.travelerCount }) }}</span>
						<span v-if="row.budget">{{ row.budget }}</span>
					</p>
					<p v-else-if="row.totalAmount != null" class="info">
						{{ t('travel.common.total') }} <strong>{{ bookingAmount(row.totalAmount, row.currency) }}</strong>
					</p>
				</div>
				<span class="booking-status">{{ status(tab, row.status) }}</span>
				<span class="iw-link">{{ t('iw.member.details') }} <IwIcon name="right" /></span>
			</NuxtLink>
		</div>
		<IwEmptyList v-else :title="t(`iw.member.${empty}`)" :to="$path(host ? '/companion' : '/custom')" :action="t(host ? 'Book a Companion' : 'Submit a Request')" />
		<IwPager :page="page" :count="count" @change="$emit('change', $event)" />
	</IwLoadState>
</template>

<style scoped>
.list { display: grid; gap: 16px; }
.booking { display: grid; grid-template-columns: auto minmax(0,1fr) auto auto; gap: var(--iw-gutter); align-items: center; color: inherit; text-decoration: none; }
.booking:hover { border-color: var(--iw-brand); }
.symbol { width: 104px; height: 104px; border-radius: var(--iw-r-card); overflow: hidden; display: grid; place-items: center; background: var(--iw-mist); color: var(--iw-brand); }
.symbol .ic { width: 32px; height: 32px; }
.symbol img { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
.meta, .info { font-size: var(--iw-small); color: var(--iw-muted); }
.iw-title { margin-block: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.info { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; }
.info strong { color: var(--iw-ink); font-size: var(--iw-body); }
@media (max-width: 1024px) {
	.booking { grid-template-columns: auto minmax(0,1fr) auto; gap: 8px 16px; }
	.symbol, .summary { grid-row: span 2; }
	.iw-link { justify-self: end; }
}
@media (max-width: 720px) {
	.booking { grid-template-columns: minmax(0,1fr) auto; gap: 12px 8px; }
	.symbol { display: none; }
	.summary { grid-row: auto; grid-column: 1/-1; }
}
</style>
