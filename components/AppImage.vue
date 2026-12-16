<script setup>
defineOptions({ name: 'AppImage' })

const props = defineProps({
	src: { type: String },
})
const src = computed(() => props.src)
</script>

<template>
	<!-- 图片主机开了防盗链（只认 iswink.com 的来源页）：不带来源页请求，本地和验收服务器上也能正常显示 -->
	<el-image :src="src" class="max-w-full shrink-0" referrerpolicy="no-referrer">
		<template #error>
			<div class="mi-image__error">
				<el-icon><el-icon-picture /></el-icon>
			</div>
		</template>
	</el-image>
</template>
