<script setup lang="ts">
import type { StaffVO } from '~/composables/useStaffApi'

defineOptions({ name: 'IwStaffCard' })
const props = defineProps<{ item: StaffVO }>()
const initials = computed(() => props.item.name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2))
</script>

<template>
	<IwCard class="staff-card" :to="$path(`/staff/${item.id}`)" :title="item.name" :action="$t('iw.profile')">
		<template #media>
			<div class="initials" aria-hidden="true">
				{{ initials }}
			</div>
			<TripPhoto v-if="item.avatar" class="portrait" :src="item.avatar" :alt="item.name" sizes="(max-width: 720px) 88vw, (max-width: 1024px) 50vw, 25vw" />
			<span v-if="item.rating" class="iw-badge">★ {{ item.rating }}</span>
		</template>
		<p>{{ [item.role, item.baseLocation].filter(Boolean).join(' · ') }}</p>
		<small v-if="item.languages.length">{{ item.languages.join(' · ') }}</small>
		<small v-else-if="item.skills.length">{{ item.skills.slice(0, 3).join(' · ') }}</small>
	</IwCard>
</template>

<style scoped>
.staff-card :deep(.iw-photo) { aspect-ratio: 1 / 1.05; }
.initials { height: 100%; display: grid; place-items: center; color: var(--iw-brand); font: italic 400 3.5rem var(--iw-serif); background: linear-gradient(150deg, var(--iw-sand), var(--iw-selected)); }
.staff-card:nth-child(even) .initials { background: linear-gradient(150deg, var(--iw-selected), var(--iw-sand)); }
.portrait { position: absolute; inset: 0; object-position: center 30%; }
.iw-badge { position: absolute; bottom: 12px; left: 12px; }
</style>
