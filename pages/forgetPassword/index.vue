<script setup lang="ts">
defineOptions({ name: 'RecoverPassword' })
definePageMeta({ layout: 'login' })
const { t } = useI18n()
const route = useRoute()
const target = accountReturn(route.query.redirect, $path('/'))
const login = `${$path('/login')}?redirect=${encodeURIComponent(target)}`
useSEO({ title: t('iw.auth.reset'), noIndex: true })
</script>

<template>
	<div>
		<h1 class="iw-heading">
			{{ t('iw.auth.reset') }}
		</h1>
		<p>{{ t('iw.auth.help') }}</p>
		<IwPasswordForm mode="recovery" @saved="navigateTo(login)" />
		<IwButton variant="link" :to="login">
			{{ t('iw.auth.return') }}
		</IwButton>
	</div>
</template>

<style scoped>
p { font-size: var(--iw-small); color: var(--iw-muted); margin: 14px 0 24px; }
.iw-link { margin-top: 16px; }
</style>
