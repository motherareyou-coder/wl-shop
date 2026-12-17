<script setup lang="ts">
defineOptions({ name: 'AppTourFloatCta' })

const router = useRouter()
const route = useRoute()
const chatStore = useChatStore()
const userStore = useUserStore()
const visible = ref(false)

// 滚动超过一屏后显示悬浮按钮（client-only，遵守 RESPONSIVE 规范 §5）
onMounted(() => {
	const onScroll = () => {
		visible.value = window.scrollY > window.innerHeight * 0.8
	}
	window.addEventListener('scroll', onScroll, { passive: true })
	onScroll()
	onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
})

const localePath = useLocalePath()
function goChat() {
	// AppChat 依赖登录态（WebSocket 需要 accessToken），未登录引导登录
	if (!userStore.accessToken) {
		router.push(localePath(`/login?redirect=${encodeURIComponent(route.fullPath)}`))
		return
	}
	chatStore.requestOpen()
}
</script>

<template>
	<div v-if="visible" class="float-tools">
		<button type="button" class="iw-icon" :aria-label="$t('tour.float.chatLabel')" :title="$t('tour.float.chatLabel')" @click="goChat">
			<IwIcon name="chat" />
		</button>
		<NuxtLink class="iw-icon" :to="$path('/custom')" :aria-label="$t('iw.tours.action')" :title="$t('iw.tours.action')">
			<IwIcon name="map" />
		</NuxtLink>
	</div>
</template>

<style scoped>
.float-tools { position: fixed; right: 12px; bottom: 22px; z-index: 9; display: grid; gap: 8px; }
.float-tools .iw-icon { background: var(--iw-surface); color: var(--iw-brand); border: 1px solid var(--iw-border); box-shadow: var(--iw-elevation); }
.float-tools a.iw-icon { background: var(--iw-brand); color: var(--iw-paper); }
@media (max-width: 1024px) {
	.float-tools { position: static; display: flex; padding: 8px var(--iw-inset) 24px; justify-content: flex-end; background: var(--iw-mist); }
	.float-tools a.iw-icon { display: none; }
	.float-tools button.iw-icon { width: auto; border-radius: var(--iw-r-pill); padding: 0 18px; font-size: var(--iw-small); }
	.float-tools button.iw-icon::after { content: attr(title); }
}
</style>
