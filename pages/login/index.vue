<script setup lang="ts">
import type { AuthToken } from '~/types'

defineOptions({ name: 'AccountLogin' })
definePageMeta({ layout: 'login' })
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const user = useUserStore()
const home = $path('/')
const callback = $path('/login/loginBack')
const next = computed(() => accountReturn(route.query.redirect, home))
const register = computed(() => route.query.type === '1')
const useCode = ref(false)
const form = reactive({ account: '', password: '', confirmPassword: '', code: '', agreed: false })
const attempted = ref(false)
const busy = ref(false)
const google = ref(false)
const failed = ref(false)
const formEl = ref<HTMLFormElement>()
useSEO({
	get title() { return t(register.value ? 'iw.auth.signUp' : 'iw.auth.signIn') },
	noIndex: true,
})
watch([register, useCode], () => {
	attempted.value = failed.value = false
	form.password = form.confirmPassword = form.code = ''
	form.agreed = false
})
const errors = computed(() => {
	if (!attempted.value)
		return {}
	return {
		account: register.value || useCode.value || !form.account.trim() ? memberEmailError(form.account, t) : '',
		password: (register.value || !useCode.value) && !form.password ? t('iw.auth.required') : register.value && !/^(?=.*[a-z])(?=.*\d).{8,16}$/i.test(form.password) ? t('password-required') : '',
		confirm: register.value && (!form.confirmPassword || form.password !== form.confirmPassword) ? t('iw.auth.repeatError') : '',
		code: !register.value && useCode.value && !form.code.trim() ? t('iw.auth.missingCode') : '',
		terms: register.value && !form.agreed ? t('iw.auth.check') : '',
	}
})
async function submit() {
	if (busy.value || google.value)
		return
	attempted.value = true
	failed.value = false
	if (Object.values(errors.value).some(Boolean)) {
		await nextTick()
		formEl.value?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()
		return
	}
	const account = form.account.trim()
	const endpoint = register.value ? 'email-account-register' : useCode.value ? 'email-sms-Login' : 'account-login'
	const body = register.value
		? { account, password: form.password, confirmPassword: form.confirmPassword }
		: useCode.value ? { account, code: form.code.trim() } : { account, password: form.password }
	busy.value = true
	try {
		const result = await $api<AuthToken>(`member/auth/${endpoint}`, { method: 'post', body })
		user.needAddCart = true
		user.setToken(result)
		await router.push(next.value)
	}
	catch {
		failed.value = true
	}
	finally {
		busy.value = false
	}
}
async function social() {
	if (!import.meta.client || google.value || busy.value)
		return
	google.value = true
	failed.value = false
	try {
		const target = await $api<string>('member/auth/social-auth-redirect', {
			params: { type: 40, redirectUri: next.value, loginBack: window.location.origin + callback },
		})
		if (target)
			window.location.assign(target)
		else
			failed.value = true
	}
	catch {
		failed.value = true
	}
	finally {
		google.value = false
	}
}
</script>

<template>
	<div class="auth">
		<nav :aria-label="t('My account')">
			<NuxtLink
				v-for="type in ['0', '1']" :key="type" class="iw-tab" :aria-current="register === (type === '1') ? 'page' : undefined"
				:to="{ path: route.path, query: { ...route.query, type } }" replace
			>
				{{ t(type === '0' ? 'iw.auth.signIn' : 'iw.auth.signUp') }}
			</NuxtLink>
		</nav>
		<h1 class="iw-heading">
			{{ t(register ? 'iw.auth.join' : 'iw.auth.welcome') }}
		</h1>
		<p>{{ t(register ? 'iw.auth.joinDescription' : 'iw.auth.description') }}</p>
		<form ref="formEl" novalidate :aria-busy="busy" @submit.prevent="submit">
			<IwInput v-model="form.account" name="account" :label="t('iw.email')" :placeholder="t('iw.emailHint')" autocomplete="username" type="email" required :error="errors.account" />
			<CodeSender v-if="useCode && !register" v-model="form.code" token="login-timeout" :account="form.account" :scene="0" :error="errors.code" />
			<IwInput v-else v-model="form.password" name="password" :label="t(register ? 'iw.auth.newPassword' : 'iw.auth.password')" :autocomplete="register ? 'new-password' : 'current-password'" type="password" required :error="errors.password" />
			<template v-if="register">
				<small v-if="!errors.password">{{ t('password-required') }}</small>
				<IwInput v-model="form.confirmPassword" name="confirmPassword" :label="t('iw.auth.repeat')" autocomplete="new-password" type="password" required :error="errors.confirm" />
				<div>
					<div class="consent">
						<input id="accept-terms" v-model="form.agreed" type="checkbox" required :aria-invalid="!!errors.terms" :aria-describedby="errors.terms ? 'terms-error' : undefined">
						<i18n-t keypath="iw.auth.agree" tag="label" for="accept-terms" scope="global">
							<template #terms>
								<NuxtLink :to="$path('/terms')" target="_blank" rel="noopener" class="policy-link">
									{{ t('policies.terms.title') }}
								</NuxtLink>
							</template>
							<template #privacy>
								<NuxtLink :to="$path('/privacy')" target="_blank" rel="noopener" class="policy-link">
									{{ t('policies.privacy.title') }}
								</NuxtLink>
							</template>
						</i18n-t>
					</div>
					<span v-if="errors.terms" id="terms-error" class="iw-error" role="alert">{{ errors.terms }}</span>
				</div>
			</template>
			<div v-else class="alternatives">
				<IwButton variant="link" :disabled="busy" @click="useCode = !useCode">
					{{ t(useCode ? 'iw.auth.byPassword' : 'iw.auth.byCode') }}
				</IwButton>
				<IwButton variant="link" :to="`${$path('/forgetPassword')}?redirect=${encodeURIComponent(next)}`">
					{{ t('iw.auth.forgot') }}
				</IwButton>
			</div>
			<p v-if="failed" class="iw-error" role="alert">
				{{ t('iw.auth.failed') }}
			</p>
			<IwButton type="submit" :loading="busy" :disabled="google" arrow>
				{{ t(register ? 'iw.auth.signUp' : 'iw.auth.signIn') }}
			</IwButton>
		</form>
		<template v-if="!register">
			<div class="divider">
				{{ t('iw.auth.or') }}
			</div>
			<IwButton variant="outline" class="google" :disabled="busy" :loading="google" @click="social">
				<Icon name="icon:google" aria-hidden="true" /> {{ t('iw.auth.google') }}
			</IwButton>
		</template>
	</div>
</template>

<style scoped>
nav, .alternatives, .consent, .divider { display: flex; align-items: center; flex-wrap: wrap; gap: 0 20px; }
nav { border-bottom: 1px solid var(--iw-border); margin-bottom: var(--iw-padding); }
nav .iw-tab[aria-current] { color: var(--iw-brand); font-weight: var(--iw-bold); }
nav .iw-tab[aria-current]::after { transform: scaleX(1); }
p, small, .consent, .divider { color: var(--iw-muted); font-size: var(--iw-small); }
h1 + p { margin: 10px 0 24px; }
form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
small { margin-top: -10px; }
.alternatives { justify-content: space-between; margin-block: -8px; }
.consent { flex-wrap: nowrap; gap: 10px; min-height: var(--iw-target); cursor: pointer; }
.consent input { width: 18px; height: 18px; flex: none; accent-color: var(--iw-brand); }
.consent label { cursor: pointer; }
.policy-link { color: var(--iw-brand); text-decoration: underline; text-underline-offset: 3px; }
.divider { margin-block: 16px; }
.divider::before, .divider::after { content: ''; height: 1px; background: var(--iw-border); flex: 1; }
.google { width: 100%; }
.google svg { width: 21px; height: 21px; }
@media (max-width: 720px) {
	nav { gap: 12px; }
	.alternatives { gap: 0 8px; }
}
</style>
