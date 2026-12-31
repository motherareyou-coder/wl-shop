<script setup lang="ts">
defineOptions({ name: 'AppTourFloatCta' })

const router = useRouter()
const route = useRoute()
const chatStore = useChatStore()
const userStore = useUserStore()
const localePath = useLocalePath()

// 只在登录成功后消费一次客服入口，刷新和返回首页不会重复弹出。
onMounted(async () => {
	if (route.query.chat !== '1' || !userStore.accessToken)
		return
	await nextTick()
	chatStore.requestOpen()
	router.replace({ query: { ...route.query, chat: undefined }, hash: route.hash })
})

function goChat() {
	// AppChat 依赖登录态（WebSocket 需要 accessToken），未登录引导登录
	if (!userStore.accessToken) {
		const redirect = router.resolve({ path: route.path, query: { ...route.query, chat: '1' }, hash: route.hash }).fullPath
		router.push({ path: localePath('/login'), query: { redirect } })
		return
	}
	chatStore.requestOpen()
}
</script>

<template>
	<div class="float-tools">
		<button type="button" class="iw-icon" :aria-haspopup="userStore.accessToken ? 'dialog' : undefined" :aria-label="$t('tour.float.chatLabel')" :title="$t('tour.float.chatLabel')" @click="goChat">
			<IwIcon name="chat" />
		</button>
		<NuxtLink class="iw-icon" :to="`${$path('/custom')}#custom-form`" :aria-label="$t('iw.tours.action')" :title="$t('iw.tours.action')">
			<IwIcon name="map" />
		</NuxtLink>
	</div>
</template>

<style scoped>
.float-tools { position: fixed; right: 12px; bottom: 22px; z-index: 9; display: grid; gap: 8px; }
.float-tools .iw-icon { background: var(--iw-surface); color: var(--iw-brand); border: 1px solid var(--iw-border); box-shadow: var(--iw-elevation); }
.float-tools a.iw-icon { background: var(--iw-brand); color: var(--iw-paper); }
@media (max-width: 1024px) {
	.float-tools { right: var(--iw-space-2); bottom: calc(var(--iw-space-3) + env(safe-area-inset-bottom)); display: flex; }
	:global(.tour-home:has(form:focus-within) .float-tools) { visibility: hidden; }
}
</style>
