<script setup lang="ts">
defineOptions({ name: 'CodeSender' })
const props = defineProps<{ token: string, account: string, scene: 0 | 3, error?: string }>()
const { t } = useI18n()
const invalid = ref(false)
const value = defineModel<string>({ required: true })
const outstanding = useLocalStorage<number>(props.token, 0, { initOnMounted: true })
const now = ref(0)
const seconds = computed(() => Math.max(0, Math.ceil((outstanding.value - now.value) / 1000)))
const sending = ref(false)
const notice = ref<'sent' | 'failed' | null>(null)
let timer: ReturnType<typeof setInterval>
onMounted(() => {
	now.value = Date.now()
	timer = setInterval(() => {
		now.value = Date.now()
	}, 1000)
})
onBeforeUnmount(() => clearInterval(timer))
watch(() => props.account, () => {
	notice.value = null
	invalid.value = false
})
async function send() {
	if (!props.account.trim() || sending.value || seconds.value)
		return
	invalid.value = !!memberEmailError(props.account, t)
	if (invalid.value)
		return
	sending.value = true
	notice.value = null
	try {
		await $api('member/auth/send-sms-email-code', { method: 'post', body: { account: props.account.trim(), scene: props.scene } })
		now.value = Date.now()
		outstanding.value = now.value + 60000
		notice.value = 'sent'
	}
	catch {
		notice.value = 'failed'
	}
	finally {
		sending.value = false
	}
}
</script>

<template>
	<div>
		<div class="code">
			<IwInput v-model="value" name="code" autocomplete="one-time-code" required :label="$t('iw.auth.code')" :error="error" />
			<IwButton variant="outline" :disabled="!account.trim() || !!seconds" :loading="sending" @click="send">
				{{ $t('iw.auth.codeButton') }} <span v-if="seconds">({{ seconds }})</span>
			</IwButton>
		</div>
		<small v-if="invalid" class="iw-error" role="alert">{{ t('iw.invalidEmail') }}</small>
		<small v-if="notice === 'sent'" role="status">{{ $t('iw.auth.codeSent') }}</small>
		<small v-if="notice === 'failed'" role="alert" class="iw-error">{{ $t('iw.auth.failed') }}</small>
	</div>
</template>

<style scoped>
.code { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: start; }
.code .iw-action { margin-top: 28px; min-height: 48px; padding-inline: 14px; gap: 4px; }
</style>
