<template>
	<small class="privacy-note">
		{{ $t('iw.privacy') }}
		<NuxtLink :to="$path('/privacy')" target="_blank" rel="noopener">{{ $t('policies.privacy.title') }}</NuxtLink>
	</small>
</template>

<style scoped>
.privacy-note { display: block; margin-block: var(--iw-space-2); color: var(--iw-muted); font-size: var(--iw-small); line-height: 1.6; }
.privacy-note a { color: var(--iw-brand); text-decoration: underline; text-underline-offset: 3px; }
</style>
