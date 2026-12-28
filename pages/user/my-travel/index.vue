<script setup lang="ts">
import type { BookingTab } from '~/types/travel'
import ClaimInquiries from './components/ClaimInquiries.vue'

defineOptions({ name: 'MyTravelCache' })
definePageMeta({ name: 'MyTravelCache', layout: 'travel', title: 'My Travel Service' })
const { t } = useI18n()
useSEO({ title: t('My Travel Service'), noIndex: true })
const route = useRoute()
const router = useRouter()
const tabs: BookingTab[] = ['travel', 'escort', 'preorder', 'order']
const items = computed(() => tabs.map(key => ({ key, label: t(`iw.member.${key}`) })))
const tab = computed(() => tabs.find(item => item === route.query.tab) || 'travel')
const page = computed(() => tab.value !== 'travel' && Number.isSafeInteger(Number(route.query.page)) ? Math.max(1, Number(route.query.page)) : 1)
const revision = ref(0)
function show(key: string, next = 1) {
	router.replace({ query: { ...route.query, tab: key, page: next > 1 ? String(next) : undefined } })
}
</script>

<template>
	<IwAccount :back="$path('/user')" :title="t('iw.member.title')" :description="t('iw.member.hint')" photo>
		<template #header>
			<IwButton variant="link" arrow :to="$path('/user/travel-support')">
				{{ t('travelSupport.title') }}
			</IwButton>
		</template>
		<IwChoices :model-value="tab" :items="items" :label="t('iw.member.title')" tabs @update:model-value="show" />
		<div class="description">
			<p>{{ t(`iw.member.${tab}Hint`) }}</p>
		</div>
		<ClaimInquiries v-if="tab === 'travel'" :key="revision" @claimed="revision++" />
		<IwBookingList :key="`${tab}-${page}-${revision}`" :tab="tab" :page="page" @change="show(tab, $event)" />
	</IwAccount>
</template>

<style scoped>
.description { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 16px; justify-content: space-between; padding-block: 18px; color: var(--iw-muted); }
@media (max-width: 720px) {
	:deep(.choices.tabs) { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 4px; border: 0; }
	:deep(.iw-tab) { font-size: var(--iw-small); justify-content: center; border-radius: var(--iw-r-control); }
	:deep(.iw-tab[aria-pressed=true]) { background: var(--iw-selected); }
}
</style>
