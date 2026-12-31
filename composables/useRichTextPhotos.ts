import { fallBackToOriginal, recoverFailedImages } from '~/composables/usePhotoSource'
import { originalPhotoUrl, photoSrcset } from '~/config/trip-photos'

/**
 * 富文本正文里的照片：后台编辑器把图床图片直接插在正文里（比如放在对应那一天的段落后面），
 * 这里在净化之后的 HTML 上补齐分档地址、懒加载和图注，并处理「图床转换地址加载失败时退回原图」。
 * 净化器输出的 img 标签固定是 <img src="…"> 或 <img src="…" alt="…">，这里按这个格式替换。
 */

/** 从后台正文里取出图片地址（保持出现顺序，去重）。只用不带回溯的正则：正文来自用户 */
export function contentImageUrls(html: unknown): string[] {
	const source = typeof html === 'string' ? html : ''
	const urls: string[] = []
	const pattern = /<img\b[^>]*?\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/gi
	for (const match of source.matchAll(pattern)) {
		const url = (match[1] ?? match[2] ?? '').trim()
		if (url && !urls.includes(url))
			urls.push(url)
	}
	return urls
}

export interface RichPhotoMeta {
	width?: number
	height?: number
	alt?: string
	credit?: string
}

/**
 * 给净化后的正文里的每张图床图片换成带分档地址的 figure。
 * @param safeHtml 已经过 toSafeRichText(html, { images: true }) 的正文
 * @param meta 按图片地址查到的说明与署名（后台文件表）
 * @param sizes 图片在页面上的显示宽度，配合 srcset 选档
 */
export function withRichPhotos(safeHtml: string, meta: Record<string, RichPhotoMeta> | Map<string, RichPhotoMeta>, sizes: string): string {
	const lookup = (url: string) => (meta instanceof Map ? meta.get(url) : meta[url])
	const build = (encodedSrc: string, tagAlt: string): string | null => {
		const src = encodedSrc.replace(/&amp;/g, '&')
		if (!src.startsWith('https://img.iswink.com/'))
			return null
		const original = originalPhotoUrl(src)
		const alt = String(lookup(src)?.alt || lookup(original)?.alt || tagAlt || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim()
		const escapedAlt = alt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
		const srcset = photoSrcset(original)
		const photo = lookup(src) || lookup(original)
		const width = Number(photo?.width)
		const height = Number(photo?.height)
		// 没有原图尺寸时先预留横图空间，加载完成后按图片自身比例排版，不裁掉内容。
		const size = Number.isSafeInteger(width) && Number.isSafeInteger(height) && width > 0 && height > 0
			? `width="${width}" height="${height}"`
			: 'width="1200" height="800" style="aspect-ratio:auto 3/2"'
		return `<figure class="rich-photo"><img ${size} src="${original}"${srcset ? ` srcset="${srcset}" sizes="${sizes}"` : ''} alt="${escapedAlt}" loading="lazy" decoding="async" referrerpolicy="no-referrer">${escapedAlt ? `<figcaption>${escapedAlt}</figcaption>` : ''}</figure>`
	}
	let html = safeHtml.replace(/<p>(?:<br>)?<img src="([^"]+)"(?: alt="([^"]*)")?>(?:<br>)?<\/p>/g, (paragraph: string, src: string, alt: string) => build(src, alt) ?? paragraph)
	html = html.replace(/<img src="([^"]+)"(?: alt="([^"]*)")?>/g, (tag: string, src: string, alt: string) => build(src, alt) ?? tag)
	return html
}

/**
 * 正文图片的降级：图床转换地址加载失败（图床关了转换、超出免费额度）时去掉 srcset，让浏览器改用原图地址。
 * 用在 v-html 容器上：<div v-html="…" @error.capture="onImgError">，再在 onMounted 里调一次 recover(container)。
 * 判断规则和单张图片共用一套，见 usePhotoSource 里的 recoverFailedImages
 */
export function useRichTextPhotos() {
	// error 事件不冒泡，只能靠捕获阶段的委托
	function onImgError(event: Event) {
		fallBackToOriginal(event.target)
	}
	return { onImgError, recover: recoverFailedImages }
}
