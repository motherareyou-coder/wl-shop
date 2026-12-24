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
			<IwIcon :name="item.icon" />
			<div><strong>{{ item.title }}</strong><p>{{ item.text }}</p></div>
		</li>
	</ul>
</template>

<style scoped>
.facts { display: flex; gap: clamp(20px, 4vw, 64px); padding-block: clamp(24px, 3vw, 48px); border-bottom: 1px solid var(--iw-border); }
li { flex: 1; display: flex; gap: 16px; }
.ic { flex: none; width: 28px; height: 28px; color: var(--iw-brand); }
p { font-size: var(--iw-small); margin-top: 5px; }
@media (max-width: 720px) { .facts { flex-direction: column; } }
</style>
