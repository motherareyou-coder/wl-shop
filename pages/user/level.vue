<script setup lang="ts">
import type { MemberLevel } from '~/types'

defineOptions({ name: 'MemberLevelPage' })
definePageMeta({ layout: 'travel', title: 'MemberLevelPage' })
const { t } = useI18n()
useSEO({ title: t('iw.member.level'), noIndex: true })
const user = useUserStore()
const { data, pending, error, refresh } = await useAPI<MemberLevel[]>('member/level/list')
</script>

<template>
	<IwAccount :title="t('iw.member.level')" :back="$path('/user')">
		<div class="booking-stack">
			<IwLoadState :pending="pending" :error="!!error" @retry="refresh()">
				<section class="booking-stack">
					<h2 class="iw-title">
						{{ t('iw.shop.levels') }}
					</h2>
					<div v-if="data?.length" class="levels">
						<article v-for="step in data" :key="step.level" class="iw-panel booking-stack" :aria-current="user.user.level?.level === step.level ? 'step' : undefined">
							<div class="booking-row">
								<span class="iw-label">{{ t('iw.shop.level', { n: step.level }) }}</span>
								<IwIcon v-if="user.user.level?.level === step.level" name="check" />
							</div>
							<h3 class="iw-title">
								{{ step.name }}
							</h3>
							<p class="booking-meta">
								{{ t('iw.shop.requiredXp', { n: step.experience }) }}
							</p>
							<strong v-if="step.discountPercent">{{ t('iw.shop.discount', { n: step.discountPercent }) }}</strong>
						</article>
					</div>
					<p v-else class="iw-panel">
						{{ t('iw.shop.noRecords') }}
					</p>
				</section>
			</IwLoadState>
			<IwLedger kind="level" />
		</div>
	</IwAccount>
</template>

<style scoped>
.levels { display:grid; gap:16px; grid-template-columns: repeat(auto-fit,minmax(min(225px,100%),1fr)); }
article[aria-current] { background:var(--iw-selected); border-color:var(--iw-brand); }
.ic { color:var(--iw-brand); }
</style>
