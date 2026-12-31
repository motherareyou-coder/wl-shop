<script setup lang="ts">
import type { TurnstileChallenge } from '~/types/turnstile'

defineOptions({ name: 'IwTurnstile' })
const props = defineProps<{ challenge: TurnstileChallenge }>()
const { locale } = useI18n()
const { turnstileSiteKey } = useRuntimeConfig().public
const target = ref<HTMLElement>()
const open = ref(true)
let widget: string | undefined
let timer: ReturnType<typeof setTimeout>
let script: HTMLScriptElement | undefined

function cancel() {
	props.challenge.finish()
}
watch(open, (visible) => {
	if (!visible)
		cancel()
})
function render() {
	if (!import.meta.client || !target.value || !window.turnstile)
		return cancel()
	clearTimeout(timer)
	timer = setTimeout(cancel, 120000)
	try {
		widget = window.turnstile.render(target.value, {
			'sitekey': turnstileSiteKey,
			'action': props.challenge.action,
			'size': target.value.clientWidth < 300 ? 'compact' : 'normal',
			'language': locale.value,
			'retry': 'never',
			'callback': props.challenge.finish,
			'error-callback': () => {
				cancel()
				return true
			},
			'expired-callback': cancel,
			'timeout-callback': cancel,
		})
	}
	catch {
		cancel()
	}
}

onMounted(async () => {
	await nextTick()
	if (!import.meta.client || !target.value)
		return
	if (window.turnstile)
		return render()
	timer = setTimeout(cancel, 15000)
	script = document.createElement('script')
	script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
	script.async = true
	script.onload = render
	script.onerror = cancel
	document.head.append(script)
})
onBeforeUnmount(() => {
	clearTimeout(timer)
	if (!import.meta.client)
		return
	if (widget !== undefined)
		window.turnstile?.remove(widget)
	if (script) {
		script.onload = script.onerror = null
		if (!window.turnstile)
			script.remove()
	}
})
</script>

<template>
	<IwDialog v-model="open" :title="$t('iw.auth.verify')">
		<div ref="target" class="verification" role="status"></div>
	</IwDialog>
</template>

<style scoped>
.verification { display: grid; justify-items: center; min-height: 4rem; }
</style>
