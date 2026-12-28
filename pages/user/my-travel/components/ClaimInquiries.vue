<script setup lang="ts">
import type { BookingRow } from '~/types/travel'

defineOptions({ name: 'ClaimInquiries' })
const emit = defineEmits<{ claimed: [] }>()
const { t } = useI18n()
const { date, period } = useBookingLabels()
const feedback = useSiteFeedback()
// 游客用这个邮箱提交过、还没有归属账号的诉求。只有会员本人点了认领才会挂到账号下
const { data, pending, error, refresh } = await useAPI<BookingRow[]>('travel/inquiry/claimable-list')
const records = computed(() => Array.isArray(data.value) ? data.value : [])
const busy = ref(false)
const failed = ref(false)
async function claim() {
	if (busy.value || !records.value.length)
		return
	busy.value = true
	failed.value = false
	try {
		const count = await $api<number>('travel/inquiry/claim', { method: 'post', body: { ids: records.value.map(row => row.id) } })
		feedback(t('iw.member.claimDone', { n: count }), 'success')
		emit('claimed')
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
	<IwLoadState :pending="pending" :error="!!error" @retry="refresh()">
		<section v-if="records.length" class="iw-panel claim" :aria-label="t('iw.member.claimLabel')">
			<h2 class="iw-title">
				{{ records.length === 1 ? t('iw.member.claimTitleOne') : t('iw.member.claimTitleMany', { n: records.length }) }}
			</h2>
			<p>{{ t('iw.member.claimDesc') }}</p>
			<ul class="claim__list">
				<li v-for="row in records" :key="row.id" class="claim__item">
					<span class="claim__place">{{ row.destination || t('iw.member.undecided') }}</span>
					<span class="claim__meta">{{ period(row.startDate, row.endDate) }} · {{ t('iw.member.submitted', { date: date(row.createTime) }) }}</span>
				</li>
			</ul>
			<p v-if="failed" class="iw-error" role="alert">
				{{ t('iw.member.claimError') }}
			</p>
			<IwButton :loading="busy" @click="claim">
				{{ t('iw.member.claimAction') }}
			</IwButton>
		</section>
	</IwLoadState>
</template>

<style scoped>
.claim { display: grid; gap: var(--iw-space-3); margin-bottom: 16px; border-color: var(--iw-brand); }
.claim p { margin: 0; color: var(--iw-muted); }
.claim__list { display: grid; gap: var(--iw-space-2); margin: 0; padding: 0; list-style: none; }
.claim__item { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; padding-top: var(--iw-space-2); border-top: 1px solid var(--iw-border); }
.claim__place { color: var(--iw-ink); }
.claim__meta { font-size: var(--iw-small); color: var(--iw-muted); }
</style>
