<script setup lang="ts">
defineOptions({ name: 'IwDialog' })
defineProps<{ title: string }>()
const open = defineModel<boolean>({ required: true })
const dialog = ref<HTMLDialogElement>()
const id = useId()
let trigger: HTMLElement | null = null

watchEffect(() => {
	if (!dialog.value)
		return
	if (open.value && !dialog.value.open) {
		trigger = document.activeElement as HTMLElement
		dialog.value.showModal()
	}
	else if (!open.value && dialog.value.open) {
		dialog.value.close()
	}
}, { flush: 'post' })

function restoreFocus() {
	open.value = false
	trigger?.focus({ preventScroll: true })
}
</script>

<template>
	<dialog ref="dialog" class="iw iw-panel iw-dialog" :aria-labelledby="id" @close="restoreFocus" @click.self="open = false">
		<div class="content">
			<header>
				<h2 :id="id" class="iw-title">
					{{ title }}
				</h2>
				<button type="button" autofocus class="iw-icon" :aria-label="$t('iw.close')" @click="open = false">
					<IwIcon name="close" />
				</button>
			</header>
			<slot></slot>
		</div>
	</dialog>
</template>

<style scoped>
:global(html:has(.iw-dialog[open])) { overflow: hidden; }
dialog.iw-dialog { width: min(540px, 100% - 32px); margin: auto; max-height: 85dvh; padding: 0; border: 0; box-shadow: var(--iw-overlay); }
dialog::backdrop { background: #0a272470; }
.content { padding: var(--iw-padding); }
header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
</style>
