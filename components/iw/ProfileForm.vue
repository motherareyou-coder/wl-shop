<script setup lang="ts">
defineOptions({ name: 'IwProfileForm' })
const emit = defineEmits<{ saved: [] }>()
const user = useUserStore()
const { t } = useI18n()
const dayjs = useDayjs()
const data = reactive({
	avatar: user.user.avatar || '',
	nickname: user.user.nickname || '',
	sex: user.user.sex,
	birthday: user.user.birthday ? dayjs(user.user.birthday).format('YYYY-MM-DD') : '',
})
const uploading = ref(false)
const busy = ref(false)
const failed = ref(false)
const attempted = ref(false)

async function upload(event: Event) {
	const input = event.target as HTMLInputElement
	const file = input.files?.[0]
	if (!file || busy.value || uploading.value)
		return
	const body = new FormData()
	body.append('file', file)
	failed.value = false
	uploading.value = true
	try {
		data.avatar = await $api<string>('infra/file/upload', { method: 'post', body })
	}
	catch {
		failed.value = true
	}
	finally {
		uploading.value = false
		input.value = ''
	}
}

async function save() {
	attempted.value = true
	if (!data.nickname.trim() || busy.value || uploading.value)
		return
	busy.value = true
	failed.value = false
	try {
		await $api('member/user/update', { method: 'put', body: { ...data, birthday: data.birthday || null } })
		await user.getInfo()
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
	<form novalidate :aria-busy="busy || uploading" @submit.prevent="save">
		<div class="identity">
			<img v-if="data.avatar" :src="data.avatar" :alt="data.nickname" width="64" height="64" referrerpolicy="no-referrer">
			<label class="iw-link upload">
				<IwIcon name="camera" />{{ t(uploading ? 'iw.member.loading' : 'iw.member.avatar') }}
				<input type="file" accept=".jpg,.jpeg,.png,.gif" :disabled="busy || uploading" @change="upload">
			</label>
			<small>{{ t('iw.member.id') }} #{{ user.user.id }}</small>
		</div>
		<IwInput v-model="data.nickname" name="nickname" :label="t('iw.member.name')" :error="attempted && !data.nickname.trim() ? t('iw.member.required') : ''" required />
		<IwInput v-model="data.birthday" name="birthday" :label="t('iw.member.birthday')" type="date" />
		<label class="iw-field">
			{{ t('iw.member.sex') }}
			<select v-model="data.sex" class="iw-input">
				<option v-if="data.sex !== 0 && data.sex !== 1" :value="data.sex">{{ t('iw.member.unset') }}</option>
				<option :value="0">{{ t('iw.member.male') }}</option>
				<option :value="1">{{ t('iw.member.female') }}</option>
			</select>
		</label>
		<p v-if="failed" role="alert" class="iw-error">
			{{ t('iw.member.actionError') }}
		</p>
		<IwButton type="submit" :loading="busy" :disabled="uploading">
			{{ t('iw.member.save') }}
		</IwButton>
	</form>
</template>

<style scoped>
form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; }
.identity { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
img { border-radius: 50%; object-fit: cover; }
.upload { position: relative; overflow: hidden; }
.upload:focus-within { outline: 3px solid var(--iw-focus); }
.upload input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
small { color: var(--iw-muted); }
</style>
