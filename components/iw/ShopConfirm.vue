<script setup lang="ts">
defineOptions({ name: 'IwShopConfirm' })
const props = defineProps<{ title: string, label: string, action: () => Promise<unknown> }>()
const open = defineModel<boolean>({ required: true })
const failed = ref(false)
const busy = ref(false)
watch(open, () => {
	failed.value = false
})
async function confirm() {
	if (busy.value)
		return
	busy.value = true
	failed.value = false
	try {
		await props.action()
		open.value = false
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
	<IwDialog v-model="open" :title="title">
		<div class="booking-stack">
			<slot></slot>
			<p v-if="failed" class="iw-error" role="alert">
				{{ $t('iw.member.actionError') }}
			</p>
			<div class="booking-actions">
				<IwButton :loading="busy" @click="confirm">
					{{ label }}
				</IwButton>
				<IwButton variant="link" :disabled="busy" @click="open = false">
					{{ $t('iw.member.keep') }}
				</IwButton>
			</div>
		</div>
	</IwDialog>
</template>
