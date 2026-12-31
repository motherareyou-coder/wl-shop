<script setup lang="ts">
import type { BookingRow } from '~/types/travel'

defineOptions({ name: 'ClaimInquiries' })
const emit = defineEmits<{ claimed: [] }>()
const { t } = useI18n()
const { date, period } = useBookingLabels()
const feedback = useSiteFeedback()
// 游客用这个邮箱提交过、还没有归属账号的诉求。只有会员本人点了认领才会挂到账号下
const { data, pending, error, refresh } = await useAPI<Pick<BookingRow, 'id' | 'destination' | 'startDate' | 'endDate' | 'createTime'>[]>('travel/inquiry/claimable-list', {
	key: `claimable-inquiries-${useUserStore().id}`,
})
const records = computed(() => Array.isArray(data.value) ? data.value : [])
const busy = ref<number>()
const failed = ref<number>()
const ignoring = ref<number>()
const confirm = ref(false)
const expanded = ref(false)
const summary = ref<HTMLButtonElement>()
function askIgnore(id: number) {
	ignoring.value = id
	confirm.value = true
}

async function decide(id: number, action: 'claim' | 'ignore') {
	if (busy.value)
		return
	busy.value = id
	failed.value = undefined
	try {
		const count = await $api<number>(`travel/inquiry/${action}`, { method: 'post', body: { ids: [id] } })
		if (count === 1) {
			data.value = records.value.filter(item => item.id !== id)
			feedback(t(action === 'claim' ? 'iw.member.claimDone' : 'iw.member.ignored'), 'success')
		}
		else {
			feedback(t('iw.member.claimChanged'))
			await refresh()
		}
		if (action === 'claim' || !count)
			emit('claimed')
		await nextTick()
		summary.value?.focus()
	}
	catch (err) {
		if (action === 'ignore')
			throw err
		failed.value = id
	}
	finally {
		busy.value = undefined
	}
}
async function ignore() {
	if (ignoring.value)
		await decide(ignoring.value, 'ignore')
}
</script>

<template>
	<p v-if="pending" class="booking-meta" role="status">
		{{ t('iw.member.loading') }}
	</p>
	<IwNotice v-else-if="error" kind="error" :message="t('iw.member.unable')" @retry="refresh()" />
	<section v-else-if="records.length" class="claim" :aria-label="t('iw.member.claimLabel')">
		<button ref="summary" type="button" class="claim__summary" :aria-expanded="expanded" @click="expanded = !expanded">
			{{ t(records.length === 1 ? 'iw.member.claimTitleOne' : 'iw.member.claimTitleMany', { n: records.length }) }}
			<IwIcon :name="expanded ? 'up' : 'down'" />
		</button>
		<div v-if="expanded">
			<p>{{ t('iw.member.claimDesc') }}</p>
			<ul class="claim__list">
				<li v-for="row in records" :key="row.id" class="claim__item">
					<div>
						<strong>{{ row.destination || t('iw.member.undecided') }}</strong>
						<p>{{ [period(row.startDate, row.endDate), t('iw.member.submitted', { date: date(row.createTime) })].filter(Boolean).join(' · ') }}</p>
						<p v-if="failed === row.id" class="iw-error" role="alert">
							{{ t('iw.member.claimError') }}
						</p>
					</div>
					<div class="booking-actions">
						<IwButton variant="link" :disabled="!!busy" :loading="busy === row.id && !confirm" @click="decide(row.id, 'claim')">
							{{ t('iw.member.claimAction') }}
						</IwButton>
						<button type="button" class="claim__ignore" :disabled="!!busy" @click="askIgnore(row.id)">
							{{ t('iw.member.notMine') }}
						</button>
					</div>
				</li>
			</ul>
		</div>
		<IwShopConfirm v-model="confirm" :title="t('iw.member.ignoreTitle')" :label="t('iw.member.ignore')" :action="ignore">
			<p>{{ t('iw.member.ignoreHint') }}</p>
		</IwShopConfirm>
	</section>
</template>

<style scoped>
.claim { margin-bottom: var(--iw-space-4); font-size: var(--iw-small); color: var(--iw-muted); }
.claim__summary, .claim__ignore { display: inline-flex; align-items: center; gap: var(--iw-space-2); min-height: var(--iw-target); padding: 0; color: inherit; border: 0; background: transparent; cursor: pointer; }
.claim__summary:hover, .claim__ignore:hover { color: var(--iw-brand); text-decoration: underline; }
.claim__list { margin-top: var(--iw-space-2); padding: 0; list-style: none; }
.claim__item { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--iw-space-1) var(--iw-space-4); padding-block: var(--iw-space-3); border-top: 1px solid var(--iw-border); }
.claim__item strong { color: var(--iw-ink); }
</style>
