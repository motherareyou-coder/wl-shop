<script setup lang="ts">
defineOptions({ name: 'AppTourTrust' })
const items = ['shield', 'wallet', 'headset', 'calendar'] as const
</script>

<template>
	<IwSection :title="$t('iw.trust')">
		<div class="iw-grid-cards">
			<article v-for="(icon, i) in items" :key="icon">
				<IwIcon :name="icon" />
				<h3 class="iw-title">
					{{ $t(`iw.trust${i}`) }}
				</h3>
				<p>{{ $t(`iw.trust${i}Text`) }}</p>
			</article>
		</div>
	</IwSection>
</template>

<style scoped>
svg { width: 30px; height: 30px; color: var(--iw-brand); }
h3 { margin: 16px 0 8px; }
p { font-size: var(--iw-small); }
@media (max-width: 720px) {
	article { position: relative; padding-left: 46px; }
	svg { position: absolute; left: 0; top: 2px; }
	h3 { margin-top: 0; }
}
</style>
