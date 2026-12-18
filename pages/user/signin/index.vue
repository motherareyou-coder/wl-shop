<script setup lang="ts">
import type { SignIn, SignInConfig } from '~/types'

defineOptions({ name: 'MemberCheckIn' })
definePageMeta({ layout: 'travel', title: 'MemberCheckIn' })
const { t } = useI18n()
useSEO({ title: t('iw.member.rewards'), noIndex: true })
const user = useUserStore()
const [summary, rewards] = await Promise.all([
	useAPI<SignIn>('member/sign-in/record/get-summary'),
	useAPI<SignInConfig[]>('member/sign-in/config/list'),
])
const { data, pending, error } = summary
const busy = ref(false)
const failed = ref(false)
const done = ref(false)
async function checkIn() {
	if (busy.value || done.value || data.value?.todaySignIn)
		return
	busy.value = true
	failed.value = false
	try {
		await $api('member/sign-in/record/create', { method: 'post' })
		done.value = true
		await Promise.all([summary.refresh(), user.getInfo()])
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
	<IwAccount :title="t('iw.member.rewards')" :back="$path('/user')">
		<IwLoadState :pending="pending || rewards.pending.value" :error="!!error || !!rewards.error.value" :missing="!data" @retry="summary.refresh();rewards.refresh()">
			<div v-if="data" class="booking-stack">
				<section class="iw-panel booking-row streak">
					<div>
						<h2 class="iw-label">
							{{ t('iw.shop.streak') }}
						</h2>
						<strong class="iw-heading">{{ data.continuousDay }}</strong>
					</div>
					<IwButton :loading="busy" :disabled="done || data.todaySignIn" @click="checkIn">
						{{ t(done || data.todaySignIn ? 'iw.shop.checked' : 'iw.shop.checkIn') }}
					</IwButton>
				</section>
				<p v-if="failed" role="alert" class="iw-error">
					{{ t('iw.member.actionError') }}
				</p>
				<div class="days">
					<div v-for="step in rewards.data.value" :key="step.day" class="iw-panel" :class="{ earned: data.continuousDay >= step.day }">
						<IwIcon :name="data.continuousDay >= step.day ? 'check' : 'spark'" />
						<p class="booking-meta">
							{{ t('iw.shop.days', { n: step.day }) }}
						</p>
						<strong>{{ t('iw.shop.pointsBonus', { n: step.point }) }}</strong>
					</div>
				</div>
				<div>
					<IwButton variant="link" arrow :to="$path('/user/points')">
						{{ t('iw.shop.openHistory') }}
					</IwButton>
				</div>
			</div>
		</IwLoadState>
	</IwAccount>
</template>

<style scoped>
.streak { background:var(--iw-mist); }
.days { display:grid; grid-template-columns:repeat(auto-fit,minmax(128px,1fr)); gap:12px; }
.days .iw-panel { padding:20px 12px; text-align:center; }
.days p { margin-block:8px; }
.ic { color:var(--iw-brand); margin:auto; }
.earned { background:var(--iw-selected); border-color:var(--iw-brand); }
</style>
