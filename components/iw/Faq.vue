<script setup lang="ts">
defineOptions({ name: 'IwFaq' })
defineProps<{ questions: { q: string, a: string }[] }>()
</script>

<template>
	<section class="iw-section">
		<div class="iw-grid iw-container">
			<h2 class="iw-heading">
				{{ $t('iw.faq') }}
			</h2>
			<div class="questions">
				<details v-for="(item, i) in questions" :key="item.q" name="questions" :open="i === 0">
					<summary>{{ item.q }} <IwIcon name="down" /></summary>
					<p>{{ item.a }}</p>
				</details>
			</div>
		</div>
	</section>
</template>

<style scoped>
section { background: var(--iw-mist); scroll-margin-top: var(--iw-bar); }
h2 { grid-column: span 4; text-wrap: balance; }
.questions { grid-column: span 8; border-top: 1px solid var(--iw-border); }
details { border-bottom: 1px solid var(--iw-border); }
summary { display: flex; justify-content: space-between; align-items: center; cursor: pointer; padding-block: 20px; gap: 16px; font-weight: var(--iw-medium); }
summary::-webkit-details-marker { display: none; }
details[open] svg { transform: rotate(180deg); }
p { font-size: var(--iw-small); margin: 0 0 20px; }
@media (max-width: 1024px) {
	h2, .questions { grid-column: 1/-1; }
}
</style>
