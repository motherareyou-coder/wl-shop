<script setup lang="ts">
defineOptions({ name: 'IwSection' })
withDefaults(defineProps<{
	title: string
	accent?: string
	intro?: string
	to?: string
	action?: string
	tone?: 'paper' | 'mist' | 'sand'
}>(), { tone: 'paper' })
</script>

<template>
	<section class="iw-section" :class="tone">
		<div class="iw-container">
			<header class="section-title">
				<div>
					<h2 class="iw-heading">
						{{ title }} <span v-if="accent" class="iw-heading__accent">{{ accent }}</span>
					</h2>
					<p v-if="intro">
						{{ intro }}
					</p>
				</div>
				<IwButton v-if="action && to" variant="link" :to="to" arrow>
					{{ action }}
				</IwButton>
			</header>
			<slot></slot>
		</div>
	</section>
</template>

<style scoped>
.mist { background: var(--iw-mist); }
.sand { background: var(--iw-sand); }
.section-title { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 8px; margin-bottom: var(--iw-padding); }
p { max-width: 62ch; margin: 12px 0 0; color: var(--iw-muted); }
@media (max-width: 720px) {
	.section-title { gap: 0; }
	p { font-size: var(--iw-small); }
}
</style>
