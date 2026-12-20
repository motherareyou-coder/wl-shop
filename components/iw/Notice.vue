<script setup lang="ts">
defineOptions({ name: 'IwNotice' })
defineProps<{
	message: string
	kind?: 'empty' | 'restricted' | 'error'
}>()
defineEmits<{ retry: [] }>()
</script>

<template>
	<div class="iw-panel notice" :role="kind === 'error' ? 'alert' : 'status'">
		<span class="notice__icon">
			<IwIcon :name="kind === 'restricted' ? 'shield' : kind === 'error' ? 'route' : 'compass'" />
		</span>
		<p>{{ message }}</p>
		<slot>
			<IwButton v-if="kind === 'error'" variant="link" arrow @click="$emit('retry')">
				{{ $t('iw.retryLoad') }}
			</IwButton>
		</slot>
	</div>
</template>

<style scoped>
.notice { display: flex; flex-wrap: wrap; align-items: center; gap: var(--iw-space-2) var(--iw-space-4); }
.notice__icon { display: grid; place-items: center; width: var(--iw-target); height: var(--iw-target); border-radius: 50%; background: var(--iw-mist); color: var(--iw-brand); }
.notice p { flex: 1 1 13rem; min-width: 0; margin: 0; overflow-wrap: anywhere; text-wrap: pretty; }
@media (max-width: 720px) {
	.notice { flex-direction: column; text-align: center; gap: var(--iw-space-3); }
	.notice p { flex: auto; }
}
</style>
