/**
 * 照片的地址约定与署名汇总。
 * 照片的说明（alt）、摄影师署名和原图页面都存在后台文件表里，由接口返回（行程接口的 imageMeta、
 * infra/file/meta），这里只保留和地址有关的两件事：文件名怎么取、怎么向图床要合适的尺寸。
 */

export interface PhotoMeta {
	alt: string
	credit: string
	creditUrl: string
}

/** 从图片地址取文件名（去掉路径和查询串） */
export function photoFileName(url: string): string {
	const path = String(url || '').split(/[?#]/)[0]
	return path.slice(path.lastIndexOf('/') + 1)
}

/**
 * 图床走 Cloudflare 图片转换：图床里只存一张原图，各档宽度在访问时生成。
 * 只有图床域名下、不带查询串的地址会走转换（查询串多为临时签名，原样使用）。
 */
const IMAGE_HOST = 'https://img.iswink.com/'
/**
 * 固定的宽度档位，从小到大。不要传任意宽度：图床上每个「图片 × 宽度」是一个计费单位（每月 5000 个以内免费）。
 * 最大一档比常见的 1600 宽原图略小：请求的宽度和原图相同时，图床会原样返回文件，不转格式。
 */
export const PHOTO_WIDTHS = [320, 480, 800, 1200, 1580] as const
/** 输出质量。图床的默认质量比原来存的小图还大；70 是对比陶俑、雾景、夜景三类照片后定的 */
const PHOTO_QUALITY = 70

export function isHostedImage(url: string): boolean {
	return typeof url === 'string' && url.startsWith(IMAGE_HOST) && !/[?#]/.test(url)
}

/**
 * 数据里有些地址记的是 -800 小图（如分类封面，命名约定是同一张照片的 silk-road-1-1600.jpg / silk-road-1-800.jpg）。
 * 转换以原图为准，按命名约定换成 -1600 的原图；不符合约定的地址原样返回
 */
export function originalPhotoUrl(url: string): string {
	const name = photoFileName(url)
	const dot = name.lastIndexOf('.')
	if (dot === -1 || !name.slice(0, dot).endsWith('-800'))
		return url
	return url.replace(name, `${name.slice(0, dot - 4)}-1600${name.slice(dot)}`)
}

/** 是不是图床的转换地址 */
export function isTransformedUrl(url: string): boolean {
	return typeof url === 'string' && url.startsWith(`${IMAGE_HOST}cdn-cgi/image/`)
}

/** 转换地址对应的原地址（去掉转换入口和参数）；不是转换地址时原样返回 */
export function plainPhotoUrl(url: string): string {
	if (!isTransformedUrl(url))
		return url
	// 形如 https://img.iswink.com/cdn-cgi/image/width=800,format=auto,quality=70/trips/a-1600.jpg
	return IMAGE_HOST + url.split(/[?#]/)[0].slice(`${IMAGE_HOST}cdn-cgi/image/`.length).replace(/^[^/]+\//, '')
}

/** 向图床要指定宽度的一档：浏览器支持 AVIF 给 AVIF，否则 WebP，再否则原格式。不是图床地址时原样返回 */
export function sizedPhotoUrl(url: string, width: number): string {
	if (!isHostedImage(url))
		return url
	return `${IMAGE_HOST}cdn-cgi/image/width=${width},format=auto,quality=${PHOTO_QUALITY}/${url.slice(IMAGE_HOST.length)}`
}

/** <img srcset> 用的候选串：每档宽度一个地址，浏览器按 sizes 自己选。不是图床地址时返回空串（只用原地址一档） */
export function photoSrcset(url: string): string {
	if (!isHostedImage(url))
		return ''
	return PHOTO_WIDTHS.map(width => `${sizedPhotoUrl(url, width)} ${width}w`).join(', ')
}

/**
 * 一组照片的署名（去重、保持出现顺序），用于区块底部的「图片署名」。
 * 只收有署名的照片；大小两档署名相同时只算一次
 */
export function photoCredits(items: Array<{ credit?: string, creditUrl?: string }>): Array<{ name: string, source?: string }> {
	const seen = new Set<string>()
	const credits: Array<{ name: string, source?: string }> = []
	for (const item of items || []) {
		const name = String(item?.credit || '').trim()
		if (!name || seen.has(name))
			continue
		seen.add(name)
		credits.push({ name, source: item?.creditUrl || undefined })
	}
	return credits
}
