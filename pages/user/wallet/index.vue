<script setup lang="ts">
import type { PayWallet } from '~/types'

defineOptions({ name: 'MemberWallet' })
definePageMeta({ layout: 'travel', title: 'MemberWallet' })
const { t } = useI18n()
useSEO({ title: t('iw.member.wallet'), noIndex: true })
const route = useRoute()
const { show } = useShopPage()
const points = computed(() => route.query.type === '0')
const user = useUserStore()
const { data, pending, error, refresh } = await useAPI<PayWallet>('pay/wallet/get')
</script>

<template>
	<IwAccount :title="t('iw.member.wallet')" :back="$path('/user')">
		<div class="booking-stack">
			<IwLoadState :pending="pending" :error="!!error" :missing="!data" @retry="refresh()">
				<div class="totals">
					<button v-for="choice in ['1', '0']" :key="choice" class="iw-panel" type="button" :aria-pressed="points === (choice === '0')" @click="show(1, { type: choice, flow: undefined, from: undefined, to: undefined })">
						<span class="iw-label">{{ t(choice === '0' ? 'iw.shop.points' : 'iw.shop.balance') }}</span>
						<strong class="iw-heading"><ProductPrice v-if="choice === '1'" :data="data?.balance" :currency="data?.currency ?? null" plain /><template v-else>{{ user.user.point ?? '—' }}</template></strong>
					</button>
				</div>
			</IwLoadState>
			<IwLedger :key="String(points)" :kind="points ? 'points' : 'wallet'" />
		</div>
	</IwAccount>
</template>

<style scoped>
.totals { display:grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: var(--iw-gutter); }
button { display:grid; justify-items:start; text-align:left; gap: 16px; color:inherit; }
button[aria-pressed=true] { border-color:var(--iw-brand); background:var(--iw-selected); }
@media (max-width:720px) { .totals { gap: 8px; } .iw-panel { padding: 16px; } .iw-heading { font-size:var(--iw-title); } }
</style>
