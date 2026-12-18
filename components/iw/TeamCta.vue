<script setup lang="ts">
defineOptions({ name: 'IwTeamCta' })
</script>

<template>
	<IwSection tone="sand" :title="$t('iw.people.help')" :intro="$t('iw.people.helpText')">
		<div class="actions">
			<IwButton :to="$path('/companion')" arrow>
				{{ $t('iw.enquiry.host') }}
			</IwButton>
			<IwButton variant="outline" :to="$path('/full')">
				{{ $t('iw.fullAction') }}
			</IwButton>
		</div>
	</IwSection>
</template>

<style scoped>
.actions { display: flex; flex-wrap: wrap; gap: 12px; }
</style>
