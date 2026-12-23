import { originalPhotoUrl, photoSrcset } from '~/config/trip-photos'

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
	/**
	 * 页面是服务端渲染的，图片在脚本接管前就开始加载；那时已经失败的图不会再报 error 事件，
	 * 所以组件挂载后主动补查一次（加载完成但宽度为 0 = 已经失败）
	 */
	function recover(img?: HTMLImageElement | null) {
		if (img && img.hasAttribute('srcset') && img.complete && img.naturalWidth === 0)
			onError()
	}
	return { srcset, failed, onError, recover }
}
