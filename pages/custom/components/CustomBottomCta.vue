<script setup lang="ts">
defineOptions({ name: 'CustomBottomCta' })
</script>

<template>
	<IwSection :title="$t('iw.formTitle')" :intro="$t('tour.customPage.bottomCtaDesc')" tone="mist">
		<div class="actions">
			<IwButton to="#custom-form" arrow>
				{{ $t('iw.tours.action') }}
			</IwButton>
			<IwButton :to="$path('/full')" variant="outline">
				{{ $t('iw.full') }}
			</IwButton>
			<IwButton :to="$path('/companion')" variant="outline">
				{{ $t('iw.hosts.tab') }}
			</IwButton>
		</div>
	</IwSection>
</template>

<style scoped>
.actions { display: flex; flex-wrap: wrap; gap: 12px; }
</style>
