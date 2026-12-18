<script setup lang="ts">
defineOptions({ name: 'IwPasswordForm' })
const props = defineProps<{ mode: 'recovery' | 'first' | 'change', email?: string }>()
const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const account = ref(props.email ?? '')
const password = ref('')
const repeat = ref('')
const code = ref('')
const attempted = ref(false)
const busy = ref(false)
const failed = ref(false)
const form = ref<HTMLFormElement>()
const errors = computed(() => {
	if (!attempted.value)
		return {}
	return {
		account: props.mode === 'recovery' ? memberEmailError(account.value, t) : '',
		password: !password.value ? t('iw.auth.required') : props.mode === 'first' && password.value.length < 8 ? t('iw.auth.short') : '',
		repeat: props.mode !== 'change' && password.value !== repeat.value ? t('iw.auth.repeatError') : '',
		code: props.mode !== 'first' && !code.value.trim() ? t('iw.auth.missingCode') : '',
	}
})
async function submit() {
	if (busy.value)
		return
	attempted.value = true
	failed.value = false
	if (Object.values(errors.value).some(Boolean)) {
		await nextTick()
		form.value?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()
		return
	}
	busy.value = true
	try {
		await $api('member/user/update-password', {
			method: props.mode === 'first' ? 'post' : 'put',
			body: {
				password: password.value,
				code: props.mode === 'first' ? undefined : code.value.trim(),
				account: props.mode === 'recovery' ? account.value.trim() : undefined,
			},
		})
		emit('saved')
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
	<form ref="form" novalidate :aria-busy="busy" @submit.prevent="submit">
		<IwInput v-if="mode === 'recovery'" v-model="account" :label="t('iw.email')" type="email" name="account" autocomplete="username" required :error="errors.account" />
		<p v-if="mode === 'change'">
			{{ email || t('iw.auth.noEmail') }}
		</p>
		<CodeSender v-if="mode !== 'first'" v-model="code" :token="mode === 'change' ? 'updatePsw-timeout' : 'forgetPsw-timeout'" :account="account" :scene="3" :error="errors.code" />
		<IwInput v-model="password" :label="t('iw.auth.newPassword')" type="password" name="password" autocomplete="new-password" required :error="errors.password" />
		<IwInput v-if="mode !== 'change'" v-model="repeat" :label="t('iw.auth.repeat')" type="password" name="repeat" autocomplete="new-password" required :error="errors.repeat" />
		<p v-if="failed" role="alert" class="iw-error">
			{{ t('iw.auth.failed') }}
		</p>
		<IwButton type="submit" arrow :loading="busy">
			{{ t(mode === 'first' ? 'iw.auth.first' : 'iw.auth.change') }}
		</IwButton>
	</form>
</template>

<style scoped>
form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; overflow-wrap: anywhere; }
</style>
