import { defineNuxtRouteMiddleware, navigateTo } from 'nuxt/app'

export default defineNuxtRouteMiddleware(async (to) => {
	const userStore = useUserStore()
	const localePath = useLocalePath()
	if (to.path.includes('user')) {
		if (!userStore.accessToken && to.meta.needLogin !== false) {
			// 重定向到登录页
			return navigateTo(`${localePath(`/login`)}?redirect=${encodeURIComponent(to.fullPath)}`)
		}
		// 购物车允许游客访问。已登录时需在布局和页面同时渲染前准备好账户。
		if (userStore.accessToken && !userStore.id) {
			await userStore.getInfo()
		}
	}
	else if (to.path.includes('login') && userStore.accessToken) {
		return navigateTo(localePath('/'))
	}
})
