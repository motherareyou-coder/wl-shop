<script setup lang="ts">
defineOptions({ name: 'IwShopPhotos' })
const model = defineModel<File[]>({ required: true })
const error = ref(false)
const previews = ref<string[]>([])
function select(event: Event) {
	const input = event.target as HTMLInputElement
	const files = Array.from(input.files || [])
	input.value = ''
	error.value = files.length + model.value.length > 3
	if (error.value)
		return
	model.value = [...model.value, ...files]
	previews.value.push(...files.map(file => URL.createObjectURL(file)))
}
function remove(index: number) {
	URL.revokeObjectURL(previews.value[index])
	previews.value.splice(index, 1)
	model.value = model.value.filter((_, i) => i !== index)
	error.value = false
}
onBeforeUnmount(() => previews.value.forEach(url => URL.revokeObjectURL(url)))
</script>

<template>
	<div>
		<p class="booking-meta">
			{{ $t('iw.shop.images') }}
		</p>
		<div class="booking-actions">
			<button v-for="(url, i) in previews" :key="url" type="button" :aria-label="$t('iw.shop.removeImage', { n: i + 1 })" @click="remove(i)">
				<img :src="url" alt="" width="70" height="70"><IwIcon name="close" />
			</button>
			<label v-if="previews.length < 3" class="iw-link">
				<IwIcon name="plus" /> {{ $t('iw.shop.addPhotos') }}
				<input type="file" accept="image/*" multiple @change="select">
			</label>
		</div>
		<p v-if="error" role="alert" class="iw-error">
			{{ $t('iw.shop.tooMany') }}
		</p>
	</div>
</template>

<style scoped>
button,label { position:relative; }
input { position:absolute; inset:0; width:100%; height:100%; font-size:0; opacity:0; cursor:pointer; }
input::file-selector-button { font-size:0; border:none; padding:0; }
label:focus-within { outline:3px solid var(--iw-focus); }
button { padding:0; background:transparent; border:0; cursor:pointer; }
button .ic { position:absolute; right:0; top:0; color:var(--iw-brand); background:var(--iw-surface); }
img { object-fit:cover; border-radius:var(--iw-r-control); }
</style>
