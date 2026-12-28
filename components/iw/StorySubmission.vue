<script setup lang="ts">
defineOptions({ name: 'IwStorySubmission' })
const props = defineProps<{ orderId: number }>()
const title = ref('')
const body = ref('')
const agreed = ref(false)
const busy = ref(false)
const failed = ref(false)
const state = ref<'loading' | 'ready' | 'error' | 'sent'>('loading')

async function load() {
	state.value = 'loading'
	try {
		const sent = await $api<boolean>('promotion/case-share/my-travel-submission', { params: { orderId: props.orderId } })
		state.value = sent ? 'sent' : 'ready'
	}
	catch {
		state.value = 'error'
	}
}
onMounted(load)

async function submit() {
	if (busy.value || !title.value.trim() || !body.value.trim() || !agreed.value || state.value !== 'ready')
		return
	busy.value = true
	failed.value = false
	try {
		// 只提交用户自己撰写的内容。正文以纯文本录入，转义后交给富文本审稿。
		const content = body.value.trim().replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
		await $api('promotion/case-share/create', {
			method: 'post',
			body: {
				sourceType: 2,
				orderId: props.orderId,
				title: title.value.trim(),
				content: `<p>${content.replace(/\r?\n/g, '<br>')}</p>`,
			},
		})
		state.value = 'sent'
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
	<section class="iw-panel booking-stack">
		<h2 class="iw-title">
			{{ $t('wink.submitStory') }}
		</h2>
		<IwNotice v-if="state === 'error'" kind="error" :message="$t('iw.member.unable')" @retry="load" />
		<p v-else-if="state === 'sent'" role="status">
			{{ $t('wink.submitted') }}
		</p>
		<form v-else-if="state === 'ready'" class="booking-stack" @submit.prevent="submit">
			<p>{{ $t('wink.review') }}</p>
			<IwInput v-model="title" :label="$t('wink.storyTitle')" maxlength="100" required />
			<IwInput v-model="body" type="textarea" :label="$t('wink.experience')" maxlength="5000" required />
			<label class="consent"><input v-model="agreed" type="checkbox" required> {{ $t('wink.permission') }}</label>
			<p v-if="failed" role="alert" class="iw-error">
				{{ $t('iw.failed') }}
			</p>
			<IwButton type="submit" :loading="busy" :disabled="!agreed || !title.trim() || !body.trim()">
				{{ $t('wink.send') }}
			</IwButton>
		</form>
	</section>
</template>

<style scoped>
.consent { display: flex; align-items: center; gap: var(--iw-space-3); min-height: var(--iw-target); cursor: pointer; }
.consent input { flex: none; width: 16px; height: 16px; accent-color: var(--iw-brand); }
</style>
