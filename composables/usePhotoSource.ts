import { originalPhotoUrl, photoSrcset } from '~/config/trip-photos'

/** 图床转换地址加载失败时的退回：去掉 srcset，浏览器会改用 src 里的原图地址 */
export function fallBackToOriginal(img: EventTarget | null) {
	if (img instanceof HTMLImageElement && img.hasAttribute('srcset'))
		img.removeAttribute('srcset')
}

/**
 * 挂载后补查「脚本接管前就已经加载失败」的图片。
 * 页面是服务端渲染的，图片在脚本接管前就开始加载，那时已经失败的图不会再报 error 事件。
 * 两个前提：
 * - 延后到下一个宏任务。刚插进页面的图片，这一刻浏览器还没开始处理，complete 为 true 但并不是失败
 *   （2026-12-23 实测：在纯浏览器渲染的页面里，正文一挂载就被误判成失败，全部退回了原图）
 * - 只看视口附近的图片。离得远的懒加载图还没开始下载，等它们开始加载时 error 事件已经有人接
 */
export function recoverFailedImages(scope?: Element | null) {
	if (!scope)
		return
	window.setTimeout(() => {
		const ahead = window.innerHeight + 3000
		const images = scope instanceof HTMLImageElement ? [scope] : [...scope.querySelectorAll<HTMLImageElement>('img[srcset]')]
		for (const img of images) {
			if (!img.hasAttribute('srcset') || !(img.complete && img.naturalWidth === 0))
				continue
			const rect = img.getBoundingClientRect()
			if (rect.top < ahead && rect.bottom > -3000)
				fallBackToOriginal(img)
		}
	}, 0)
}

/**
 * 给 <img> 准备图床照片的地址：src 仍用传入的地址，srcset 列出各档宽度，浏览器按显示宽度和像素密度自己选。
 * 转换地址加载失败时（图床关了转换、超出免费额度）自动退回原地址，再失败才由调用方显示兜底内容。
 *
 * 用法：
 *   const { srcset, failed, onError, recover } = usePhotoSource(() => props.src)
 *   <img ref="el" :src="props.src" :srcset="srcset || undefined" :sizes="srcset ? sizes : undefined" @error="onError">
 *   onMounted(() => recover(el.value))
 */
export function usePhotoSource(src: MaybeRefOrGetter<string>) {
	const given = computed(() => toValue(src) || '')
	const source = computed(() => originalPhotoUrl(given.value))
	// 转换地址失败过：去掉 srcset，让浏览器改用 src 的原地址
	const plain = ref(false)
	const failed = ref(false)
	const transformable = computed(() => photoSrcset(source.value) !== '')
	const srcset = computed(() => (plain.value ? '' : photoSrcset(source.value)))
	watch(given, () => {
		plain.value = false
		failed.value = false
	})
	function onError() {
		if (transformable.value && !plain.value)
			plain.value = true
		else
			failed.value = true
	}
	return { srcset, failed, onError, recover: recoverFailedImages }
}
