<script setup lang="ts">
defineOptions({ name: 'IwGuideCta' })
</script>

<template>
	<IwSection :title="$t('iw.journal.ask')" :intro="$t('iw.journal.askText')" tone="sand">
		<IwButton :to="$path('/custom')" arrow>
			{{ $t('iw.tours.action') }}
		</IwButton>
	</IwSection>
</template>
