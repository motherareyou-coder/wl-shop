<script setup lang="ts">
defineOptions({ name: 'BindEmailEntry' })
const emit = defineEmits<{ bound: [] }>()
const { t } = useI18n()
const open = ref(false)
const email = ref('')
const busy = ref(false)
const error = ref('')
const done = ref(false)
async function bind() {
	if (busy.value)
		return
	const value = email.value.trim()
	error.value = memberEmailError(value, t)
	if (error.value)
		return
	busy.value = true
	try {
		await $api('travel/inquiry/bind-email', { method: 'post', params: { email: value } })
		open.value = false
		done.value = true
		email.value = ''
		emit('bound')
	}
	catch {
		error.value = t('iw.member.actionError')
	}
	finally {
		busy.value = false
	}
}
</script>

<template>
	<div>
		<IwButton variant="link" @click="open = true; error = ''; done = false">
			{{ t('travel.inquiry.bindEntry') }}
		</IwButton>
		<p v-if="done" role="status">
			{{ t('iw.member.bound') }}
		</p>
		<IwDialog v-model="open" :title="t('travel.inquiry.bindTitle')">
			<form novalidate @submit.prevent="bind">
				<p>{{ t('travel.inquiry.bindDesc') }}</p>
				<IwInput v-model="email" :label="t('travel.inquiry.email')" type="email" autocomplete="email" required :error="error" />
				<IwButton type="submit" :loading="busy">
					{{ t('travel.inquiry.bindTitle') }}
				</IwButton>
			</form>
		</IwDialog>
	</div>
</template>

<style scoped>
form { display: grid; gap: 20px; }
</style>
