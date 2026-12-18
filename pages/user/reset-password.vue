<script setup lang="ts">
defineOptions({ name: 'SetPassword' })
definePageMeta({ title: '重置密码', layout: 'login' })
const { t } = useI18n()
useSEO({ title: t('iw.auth.first'), noIndex: true })
const success = ref(false)
</script>

<template>
	<div>
		<h1 class="iw-heading" role="status">
			{{ t(success ? 'iw.auth.updated' : 'iw.auth.first') }}
		</h1>
		<IwButton v-if="success" :to="$path('/')" arrow>
			{{ t('iw.auth.home') }}
		</IwButton>
		<template v-else>
			<p>{{ t('iw.auth.firstHelp') }}</p>
			<IwPasswordForm mode="first" @saved="success = true" />
		</template>
	</div>
</template>

<style scoped>
h1, p { margin-bottom: 20px; }
</style>
