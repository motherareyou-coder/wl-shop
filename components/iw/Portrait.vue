<script setup lang="ts">
import type { StaffVO } from '~/composables/useStaffApi'
import { destinationOfTitle, destinationPhotos } from '~/config/destinations'

defineOptions({ name: 'IwPortrait' })
const props = defineProps<{ item: StaffVO, eager?: boolean }>()
const initials = computed(() => props.item.name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2))
const city = computed(() => destinationPhotos.find(photo => photo.key === destinationOfTitle(props.item.baseLocation)?.key))
const sizes = '(max-width: 720px) 88vw, (max-width: 1024px) 50vw, 30vw'
</script>

<template>
	<div class="portrait">
		<TripPhoto v-if="!item.avatar && city" :src="city.photo" alt="" :eager="eager" :sizes="sizes" />
		<span class="initials" aria-hidden="true">{{ initials }}</span>
		<TripPhoto v-if="item.avatar" class="avatar" :src="item.avatar" :alt="item.name" :eager="eager" :sizes="sizes" />
		<span v-if="item.baseLocation" class="iw-badge"><IwIcon name="pin" />{{ item.baseLocation }}</span>
	</div>
</template>

<style scoped>
.portrait { position: relative; display: grid; place-items: center; width: 100%; height: 100%; background: linear-gradient(150deg, var(--iw-sand), var(--iw-selected)); }
.portrait img { position: absolute; inset: 0; }
.avatar { object-position: center 30%; }
.initials { position: relative; display: grid; place-items: center; padding-top: .12em; width: 2.25em; height: 2.25em; color: var(--iw-brand); font: italic 400 2.15rem/1 var(--iw-serif); background: var(--iw-paper); border-radius: 50%; box-shadow: var(--iw-elevation); }
.iw-badge { position: absolute; bottom: 12px; left: 12px; }
</style>
