<script setup>
import { recoverFailedImages } from '~/composables/usePhotoSource'
import { isTransformedUrl, plainPhotoUrl } from '~/config/trip-photos'

defineOptions({ name: 'AppImage' })

const props = defineProps({
	src: { type: String },
})
// 图床的转换地址加载失败时（图床关了转换、超出免费额度）退回原地址，再失败才显示占位图
const fellBack = ref(false)
watch(() => props.src, () => {
	fellBack.value = false
})
const src = computed(() => (fellBack.value ? plainPhotoUrl(props.src || '') : props.src))
function onError() {
	if (isTransformedUrl(src.value) && !fellBack.value)
		fellBack.value = true
}
// 服务端渲染时，图片可能在脚本接管前就已加载失败，那时没有 error 事件；挂载后补查一次（规则见 recoverFailedImages）
const imageRef = ref()
onMounted(() => recoverFailedImages(imageRef.value?.$el))
</script>

<template>
	<!-- 图片主机开了防盗链（只认 iswink.com 的来源页）：不带来源页请求，本地和验收服务器上也能正常显示 -->
	<el-image ref="imageRef" :src="src" class="max-w-full shrink-0" referrerpolicy="no-referrer" @error="onError">
		<template #error>
			<div class="mi-image__error">
				<el-icon><el-icon-picture /></el-icon>
			</div>
		</template>
	</el-image>
</template>
