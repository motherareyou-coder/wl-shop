<script setup lang="ts">
defineOptions({ name: 'IwBreadcrumb' })
defineProps<{ items: { label: string, to?: string }[] }>()
</script>

<template>
	<nav class="iw-container trail" :aria-label="$t('iw.breadcrumb')">
		<NuxtLink :to="$path('/')">
			{{ $t('home') }}
		</NuxtLink>
		<template v-for="(item, i) in items" :key="i">
			<IwIcon name="right" />
			<NuxtLink v-if="item.to" :to="$path(item.to)">
				{{ item.label }}
			</NuxtLink>
			<span v-else :aria-current="i === items.length - 1 ? 'page' : undefined">{{ item.label }}</span>
		</template>
	</nav>
</template>

<style scoped>
.trail { display: flex; align-items: center; gap: 8px; padding-block: 8px; font-size: var(--iw-small); color: var(--iw-muted); }
.trail a { color: var(--iw-brand); min-height: var(--iw-target); display: flex; align-items: center; }
.trail a:hover { text-decoration: underline; }
.trail .ic { width: 14px; height: 14px; flex: none; }
.trail span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; min-width: 0; }
@media (max-width: 720px) {
	.trail { gap: 4px; padding-block: 2px; }
	.trail > :nth-child(n + 4) { display: none; }
}
</style>
