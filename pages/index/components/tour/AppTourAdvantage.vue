<script setup lang="ts">
defineOptions({ name: 'AppTourAdvantage' })
const content = useWinkContent()
const reasons = computed(() => (['map', 'shield', 'family'] as const).map((icon, i) => ({
	icon,
	title: content.value[`iw.assurance.${i + 1}.title`],
	text: content.value[`iw.assurance.${i + 1}.text`],
})).filter(item => item.title && item.text))
</script>

<template>
	<ul v-if="reasons.length" class="facts iw-container" role="list">
		<li v-for="item in reasons" :key="item.icon">
			<svg viewBox="0 0 64 58" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<g v-if="item.icon === 'map'">
					<circle cx="33" cy="30" r="19" />
					<circle cx="33" cy="30" r="23" />
					<path d="m24 40 6-13 13-7-7 13Zm7-13 5 6M33 11v4m0 30v4M14 30h4m30 0h4M3 15h5m-2-3v6m49 28h5m-2-3v6" />
				</g>
				<g v-else-if="item.icon === 'shield'">
					<path d="M34 49H12V7h33v18M19 16h19M19 23h14M19 30h7M19 41l4-4 2 3 4-3" />
					<circle cx="44" cy="36" r="10" />
					<path d="m40 36 3 3 5-6M38 44l-3 10 8-4 7 4 1-10" />
				</g>
				<g v-else>
					<path d="M31 4q-9 6-21 7v13q0 17 21 29l4-3m17-21q.5-1 .5-5V11q-12-1-21.5-7Z" />
					<circle cx="30" cy="22" r="6.4" />
					<path d="M19 37a12 11 0 0 1 16-6" />
					<circle cx="47" cy="41" r="10.5" />
					<path d="m42.5 41 3.5 3.5 6-7" />
				</g>
			</svg>
			<div><strong>{{ item.title }}</strong><p>{{ item.text }}</p></div>
		</li>
	</ul>
</template>

<style scoped>
.facts {
	display: grid;
	grid-template-columns: 1fr 1.06fr 1.04fr;
	padding-block: 22px;
	border-bottom: 1px solid var(--iw-border);
}
li { display: flex; align-items: center; gap: 16px; }
li:not(:last-child) { padding-right: 20px; }
li + li { border-left: 1px solid var(--iw-border); padding-left: min(3.25vw, 56px); }
svg { flex: none; color: var(--iw-brand); width: 47px; height: 43px; }
strong { display: block; font-size: var(--iw-lead); font-weight: var(--iw-medium); letter-spacing: -.02em; line-height: 1.4; }
p { margin-top: 4px; font-size: var(--iw-small); line-height: 1.45; }
@media (min-width: 1200px) and (max-height: 879px) { .facts { padding-block: 18px; } }
@media (max-width: 1199px) {
	li { gap: 10px; }
	li + li { padding-left: 14px; }
	li:not(:last-child) { padding-right: 12px; }
	svg { width: 36px; }
}
@media (min-width: 721px) and (max-width: 1024px) {
	li { display: block; }
	svg { margin-bottom: 8px; }
}
@media (max-width: 720px) {
	.facts { grid-template-columns: 1fr; gap: 15px; padding: 22px 5px; }
	.facts li { gap: 16px; padding: 0; border: none; }
	p { font-size: 13px; margin-top: 2px; }
}
</style>
