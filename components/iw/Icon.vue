<script setup lang="ts">
defineOptions({ name: 'IwIcon' })
defineProps<{ name: 'bag' | 'map' | 'right' | 'up' | 'out' | 'down' | 'pause' | 'play' | 'globe' | 'person' | 'person-add' | 'sign-in' | 'sign-out' | 'menu' | 'close' | 'check' | 'pin' | 'plus' | 'spark' | 'family' | 'case' | 'temple' | 'culture' | 'camera' | 'shield' | 'calendar' | 'headset' | 'wallet' | 'heart' | 'route' | 'chat' | 'clock' | 'sun' | 'compass' }>()
</script>

<template>
	<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">
		<g v-if="name === 'map'">
			<path d="m2 5 6-2.5 8 3L22 3v16l-6 2.5-8-3L2 21Zm6-2.5v16m8-13v16" />
		</g>
		<g v-else-if="name === 'bag'">
			<path d="M4.5 7.5h15L21 21H3L4.5 7.5Z" />
			<path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4" />
		</g>
		<g v-else-if="name === 'right'">
			<path d="M3 12h17m-7-7 7 7-7 7" />
		</g>
		<g v-else-if="name === 'up'">
			<path d="M12 21V3m-7 7 7-7 7 7" />
		</g>
		<g v-else-if="name === 'out'">
			<path d="M5 19 19 5M5 5h14v14" />
		</g>
		<g v-else-if="name === 'down'">
			<path d="m6 9 6 6 6-6" />
		</g>
		<g v-else-if="name === 'pause'">
			<path d="M9 5v14m6-14v14" stroke-width="3" />
		</g>
		<g v-else-if="name === 'play'">
			<path d="m7 5 12 7-12 7z" fill="currentColor" />
		</g>
		<g v-else-if="name === 'globe'">
			<circle cx="12" cy="12" r="9.8" />
			<ellipse cx="12" cy="12" rx="4.7" ry="9.8" />
			<path d="M2.4 9h19.2m-19.2 6h19.2" />
		</g>
		<g v-else-if="name === 'person'">
			<circle cx="12" cy="7" r="4.2" />
			<path d="M3.8 21v-1a7 7 0 0 1 7-6h2.4a7 7 0 0 1 7 6v1" />
		</g>
		<g v-else-if="name === 'person-add'">
			<circle cx="9" cy="7" r="4" />
			<path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1m3-14v6m-3-3h6" />
		</g>
		<g v-else-if="name === 'sign-in'">
			<path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6M3 12h11m-4-4 4 4-4 4" />
		</g>
		<g v-else-if="name === 'sign-out'">
			<path d="M12 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6m-2-9h11m-4-4 4 4-4 4" />
		</g>
		<g v-else-if="name === 'menu'">
			<path d="M2 6h20M2 12h20M2 18h16" />
		</g>
		<g v-else-if="name === 'close'">
			<path d="m5 5 14 14M5 19 19 5" />
		</g>
		<g v-else-if="name === 'check'">
			<path d="m4 12 5 5L20 6" />
		</g>
		<g v-else-if="name === 'pin'">
			<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
			<circle cx="12" cy="10" r="2.8" />
		</g>
		<g v-else-if="name === 'plus'">
			<path d="M4 12h16M12 4v16" />
		</g>
		<g v-else-if="name === 'spark'">
			<path d="M10 4c.7 5.4 2 7 8 9-6 1.5-7 3-8 9-.8-5.6-2-7.6-8-9 5.7-1.7 7-3.2 8-9ZM19 2v6m-3-3h6" />
		</g>
		<g v-else-if="name === 'family'">
			<circle cx="9" cy="7" r="4" />
			<circle cx="18" cy="10" r="3" />
			<path d="M2 21v-1a7 7 0 0 1 14 0v1M16 15q6-1 6 6" />
		</g>
		<g v-else-if="name === 'case'">
			<rect x="2" y="7" width="20" height="14" rx="2" />
			<path d="M8 7V3h8v4M2 11l8 2h4l8-2m-12 2v2h4v-2" />
		</g>
		<g v-else-if="name === 'temple'">
			<path d="M3 11q6 0 9-7 3 7 9 7m-18 0h18M12 2v2M6 11v9m12-9v9m-8 0v-6h4v6M3 20h18M1 22h22M6 8l-1-1m13 1 1-1" />
		</g>
		<g v-else-if="name === 'culture'">
			<path d="M2 9h20L12 3ZM5 11v7m5-7v7m4-7v7m5-7v7M3 18h18M1 21h22" />
		</g>
		<g v-else-if="name === 'camera'">
			<path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" />
			<circle cx="12" cy="13" r="4" />
		</g>
		<g v-else-if="name === 'shield'">
			<path d="M12 2q5 3 9 3v6q0 7-9 11-9-4-9-11V5q4 0 9-3Z" />
			<path d="m8 12 3 3 5-6" />
		</g>
		<g v-else-if="name === 'calendar'">
			<rect x="3" y="5" width="18" height="16" rx="2" />
			<path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4" />
		</g>
		<g v-else-if="name === 'headset'">
			<path d="M3 15v-4a9 9 0 1 1 18 0v4m0 0c0 5-3 6-8 6" />
			<rect x="3" y="11" width="4" height="7" rx="1.5" />
			<rect x="17" y="11" width="4" height="7" rx="1.5" />
		</g>
		<g v-else-if="name === 'wallet'">
			<path d="M19 7V3L4 6q-2 .5-2 3v10q0 2 2 2h16V7H4m17 5h-5a2 2 0 1 0 0 4h5z" />
		</g>
		<g v-else-if="name === 'heart'">
			<path d="M12 21 4 13C-2 6 6-1 12 6 18-1 26 6 20 13Z" />
		</g>
		<g v-else-if="name === 'route'">
			<circle cx="5" cy="18" r="3" />
			<path d="M8 18h10a3 3 0 0 0 0-6H6a3 3 0 0 1 0-6h3m11-1c0 3-4 5-4 5s-4-2-4-5a4 4 0 0 1 8 0Z" />
		</g>
		<g v-else-if="name === 'chat'">
			<path d="M8 19 3 22l1-6a9 9 0 1 1 4 3Z" />
			<path d="M8 11h.1m4 0h.1m4 0h.1" stroke-width="2.4" />
		</g>
		<g v-else-if="name === 'clock'">
			<circle cx="12" cy="12" r="9.5" />
			<path d="M12 6v6l4 2" />
		</g>
		<g v-else-if="name === 'sun'">
			<circle cx="12" cy="12" r="5" />
			<path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.7 1.7M18.3 18.3 20 20M4 20l1.7-1.7M18.3 5.7 20 4" />
		</g>
		<g v-else-if="name === 'compass'">
			<circle cx="12" cy="12" r="10" />
			<path d="m7 17 3-7 7-3-3 7Z" />
		</g>
	</svg>
</template>

<style scoped>
.ic { display: block; flex: none; width: 21px; height: 21px; transition: transform var(--iw-fast); }
.iw-link .ic, .iw-action .ic { width: 18px; height: 18px; }
</style>
