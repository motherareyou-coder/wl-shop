<script setup lang="ts">
import type { StaffVO } from '~/composables/useStaffApi'

defineOptions({ name: 'IwStaffCard' })
defineProps<{ item: StaffVO, book?: boolean, detailed?: boolean, heading?: 'h2' | 'h3' }>()
</script>

<template>
	<div class="staff-card">
		<IwCard :heading="heading" :to="$path(`/staff/${item.id}`)" :title="item.name" :action="$t('iw.profile')">
			<template #media>
				<IwPortrait :item="item" />
				<span v-if="item.rating" class="iw-badge">★ {{ item.rating }}</span>
			</template>
			<p>{{ item.role }}</p>
			<small v-if="item.languages.length">{{ item.languages.join(' · ') }}</small>
			<small v-else-if="item.skills.length">{{ item.skills.slice(0, 3).join(' · ') }}</small>
			<small v-if="detailed && item.cities.length">{{ item.cities.join(' / ') }}</small>
			<p v-if="detailed && item.bio" class="bio">
				{{ item.bio }}
			</p>
		</IwCard>
		<IwButton v-if="book" variant="outline" :to="`${$path('/companion')}?host=${item.id}#cp-form`">
			{{ $t('iw.people.book') }}
		</IwButton>
	</div>
</template>

<style scoped>
.staff-card { display: flex; flex-direction: column; min-width: 0; }
.iw-card { flex: 1; }
.staff-card .iw-badge { position: absolute; top: 12px; right: 12px; }
.bio { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.iw-action { margin-top: 10px; }
</style>
