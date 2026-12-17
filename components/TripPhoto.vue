<script setup lang="ts">
// 行程照片：同一张图存了大（-1600）小（-800）两档，这里输出 srcset，浏览器按屏幕宽度自选，卡片不白下大图。
// 图片地址不符合命名约定时只有原图一档
import { smallPhotoUrl } from '~/config/trip-photos'

defineOptions({ name: 'TripPhoto' })

const props = withDefaults(defineProps<{
	src: string
	alt: string
	width?: number
	height?: number
	// 首屏大图（如详情页头图）用 eager，其余一律懒加载
	eager?: boolean
	// 告诉浏览器这张图在页面上的显示宽度，配合 srcset 选档
	sizes?: string
}>(), {
	width: 1600,
	height: 1067,
	eager: false,
	sizes: '(max-width: 720px) 100vw, 50vw',
})

const small = computed(() => smallPhotoUrl(props.src))
const srcset = computed(() => (small.value ? `${small.value} 800w, ${props.src} 1600w` : undefined))

// 图片主机开了防盗链（只认 iswink.com 的来源页）。不带来源页请求，本地、验收服务器、正式域名都能正常显示。
// 这里的站点图片不依赖来源页信息，防盗链对其他网站照常生效
const failed = ref(false)
watch(() => props.src, () => {
	failed.value = false
})
</script>

<template>
	<img
		v-if="!failed"
		:src="src"
		:alt="alt"
		:srcset="srcset"
		:sizes="srcset ? sizes : undefined"
		:width="width"
		:height="height"
		:loading="eager ? 'eager' : 'lazy'"
		:fetchpriority="eager ? 'high' : undefined"
		referrerpolicy="no-referrer"
		decoding="async"
		@error="failed = true"
	>
	<slot v-else></slot>
</template>
