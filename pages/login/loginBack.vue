<script setup lang="ts">
import type { AuthToken } from '~/types'

defineOptions({ name: 'LoginBack' })
definePageMeta({ layout: 'login' })
const { t } = useI18n()
useSEO({ title: t('iw.auth.signIn'), noIndex: true })
const user = useUserStore()
const route = useRoute()
const router = useRouter()
const home = $path('/')
const login = $path('/login')
const failed = ref(false)
onMounted(async () => {
	const { accessToken, refreshToken, redirectUri } = route.query
	if (!accessToken || typeof accessToken !== 'string') {
		await router.replace(login)
		return
	}
	try {
		user.needAddCart = true
		user.setToken({ accessToken, refreshToken } as AuthToken)
		await user.getInfo()
		const next = router.resolve(accountReturn(redirectUri, home))
		await router.replace({ path: next.path, query: { ...next.query, _t: Date.now() }, hash: next.hash })
	}
	catch {
		failed.value = true
	}
})
</script>

<template>
	<div>
		<h1 class="iw-heading" role="status">
			{{ t(failed ? 'iw.auth.waitFailed' : 'iw.auth.wait') }}
		</h1>
		<IwButton v-if="failed" :to="login">
			{{ t('iw.auth.return') }}
		</IwButton>
	</div>
</template>
