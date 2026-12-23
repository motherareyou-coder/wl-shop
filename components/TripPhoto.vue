<script setup lang="ts">
// 行程照片：图床按请求的宽度现出各档（320 / 480 / 800 / 1200 / 1580），这里输出 srcset，
// 浏览器按屏幕宽度和像素密度自选，卡片不白下大图。图床地址以外的图片只有原地址一档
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

// 图片主机开了防盗链（只认 iswink.com 的来源页）。不带来源页请求，本地、验收服务器、正式域名都能正常显示。
// 这里的站点图片不依赖来源页信息，防盗链对其他网站照常生效
const { srcset, failed, onError, recover } = usePhotoSource(() => props.src)
const el = ref<HTMLImageElement>()
// 服务端渲染时，图片可能在脚本接管前就已加载失败，那时没有 error 事件；挂载后补查一次
onMounted(() => recover(el.value))
</script>

<template>
	<img
		v-if="!failed"
		ref="el"
		:src="src"
		:alt="alt"
		:srcset="srcset || undefined"
		:sizes="srcset ? sizes : undefined"
		:width="width"
		:height="height"
		:loading="eager ? 'eager' : 'lazy'"
		:fetchpriority="eager ? 'high' : undefined"
		referrerpolicy="no-referrer"
		decoding="async"
		@error="onError"
	>
	<slot v-else></slot>
</template>
