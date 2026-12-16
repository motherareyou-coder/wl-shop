// 生成网站对外用到的全部 logo 成品：浏览器标签页图标、手机桌面图标、分享图、给搜索引擎看的 logo。
// 这些文件都按品牌组件的数据画出来，脚本自己不另存一份图形或颜色：
//   components/BrandLogo/shape.mjs        图形的形状（两种，用哪一种由 brand-mark.json 的 defaultShape 决定）
//   components/BrandLogo/brand-mark.json  配色表、默认配色、默认图形
// 所以改了组件目录里的东西，这里的成品会跟着变。
//
// 文字轮廓（assets/brand/text-outlines.json）和分享图底图（assets/brand/og-background.jpg）是现成的素材：
// 文字是按站内字体预先转成的路径，生成图片不依赖机器上装了什么字体。
// 要改分享图上的文字，需要重新导出轮廓，做法见 docs/design/logo/README.md。
//
// 生成到哪里、谁在用：
//   public/favicon.ico、favicon-16x16.png、favicon-32x32.png、favicon.svg      浏览器标签页图标：透明底、只有图形（nuxt.config.ts 的 app.head.link）；
//                                                                                   favicon.svg 是矢量版，深色标签栏上自动换成浅色线
//   public/apple-touch-icon.png                                                    手机主屏图标：白底不透明方块 + 图形，和标签页图标同一个样子
//                                                                                   （iOS 不支持透明底，圆角由系统裁）
//   public/logo.png、logo.svg                                                      .env 里 NUXT_SITE_LOGO 指向的文件
//   public/images/og-default.jpg                                                   .env 里 NUXT_DEFAULT_OG_IMAGE 指向的文件
//   public/brand/mark.svg、mark-on-dark.svg、mark-512.png                          可直接取用的图形文件（浅色底用 / 深色底用 / 512px 的圆角图标）
// 运行：pnpm brand。每条构建命令开头都会自动跑一次；内容没变的文件不会被重写。
import { Buffer } from 'node:buffer'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { SHAPES } from '../components/BrandLogo/shape.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
function read(file) {
	return fs.readFileSync(path.join(root, file))
}
function json(file) {
	return JSON.parse(read(file))
}

function fail(message) {
	console.error(`\n[brand] ${message}\n`)
	process.exit(1)
}

// ---------- 配色：只认组件目录里的配色表 ----------
const brand = json('components/BrandLogo/brand-mark.json')
const palettes = brand.palettes
if (!palettes || typeof palettes !== 'object') {
	fail('components/BrandLogo/brand-mark.json 里没有 palettes（配色表）')
}
const HEX = /^#[0-9a-f]{6}$/i
/** 一组颜色是否写得完整：至少两个色标，每个色标有位置和颜色，外加终点圆点的颜色。写得不完整就返回问题，没问题返回 null。 */
function colourProblem(colors) {
	if (!Array.isArray(colors?.stops) || colors.stops.length < 2)
		return 'stops 至少要有两个色标'
	if (colors.stops.some(s => typeof s?.offset !== 'number' || !HEX.test(s?.color)))
		return 'stops 的每一项要写成 { "offset": 0 到 1 的数字, "color": "#RRGGBB" }'
	if (!HEX.test(colors?.dot))
		return 'dot 要写成 "#RRGGBB"'
	return null
}
for (const [name, entry] of Object.entries(palettes)) {
	// 深浅底颜色相同的配色只写 stops 和 dot；不同的（比如墨线在深色底上换成浅色线）分 light、dark 两份写
	if (entry?.light || entry?.dark) {
		for (const ground of ['light', 'dark']) {
			const problem = colourProblem(entry[ground])
			if (problem)
				fail(`配色「${name}」的 ${ground} 不对：${problem}`)
		}
	}
	else {
		const problem = colourProblem(entry)
		if (problem)
			fail(`配色「${name}」不对：${problem}`)
	}
}
if (!(brand.defaultVariant in palettes)) {
	fail(`defaultVariant「${brand.defaultVariant}」不在配色表里。可以填：${Object.keys(palettes).join('、')}`)
}
const palette = palettes[brand.defaultVariant]

// ---------- 图形：只认组件目录里的形状表 ----------
const shapeName = brand.defaultShape
if (!(shapeName in SHAPES)) {
	fail(`defaultShape「${shapeName}」不在形状表里。可以填：${Object.keys(SHAPES).join('、')}（形状定义在 components/BrandLogo/shape.mjs）`)
}
const MARK = SHAPES[shapeName]
/** 取某一组颜色：深色底用 dark，浅色底用 light；配色表没分开写时两组相同。 */
function colours(onDark) {
	return (onDark ? palette.dark : palette.light) ?? palette
}

// ---------- 画法 ----------
const outlines = json('assets/brand/text-outlines.json')
const view = `${MARK.viewBox.x} ${MARK.viewBox.y} ${MARK.viewBox.w} ${MARK.viewBox.h}`
const ratio = MARK.viewBox.w / MARK.viewBox.h
const INK = '#191919'
const IVORY = '#FBF9F6'
const GOLD = '#A16207'
const WARM_BLACK = '#24201C'

let uid = 0

/** 线上渐变的定义。 */
function gradientDef(id, colors) {
	const { gradient } = MARK
	const stops = colors.stops.map(s => `<stop offset="${s.offset}" stop-color="${s.color}"/>`).join('')
	return `<linearGradient id="${id}" gradientUnits="${gradient.units}" x1="${gradient.x1}" y1="${gradient.y1}" x2="${gradient.x2}" y2="${gradient.y2}">${stops}</linearGradient>`
}

/** 线本身，用名叫 paint 的渐变上色：折线是一条描边的线（圆头、转角是圆的），手写版是一块填色的轮廓。extra 是要额外加在 path 上的属性。 */
function markLine(paint, extra = '') {
	return MARK.stroke
		? `<path${extra} fill="none" stroke="url(#${paint})" stroke-width="${MARK.stroke.width}" stroke-linecap="round" stroke-linejoin="round" d="${MARK.stroke.d}"/>`
		: `<path${extra} fill="url(#${paint})" d="${MARK.fill}"/>`
}

/** 终点圆点。 */
function markDot(fill) {
	return `<circle cx="${MARK.dot.cx}" cy="${MARK.dot.cy}" r="${MARK.dot.r}" fill="${fill}"/>`
}

/** 图形本体：线（渐变上色）和终点圆点。colors 是某一组颜色（浅色底的或深色底的）。 */
function markInner(colors) {
	const id = `brand-${uid++}`
	return `${gradientDef(id, colors)}${markLine(id)}${markDot(colors.dot)}`
}

/** 只有图形，透明底。 */
function markSvg(colors) {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}">${markInner(colors)}</svg>`
}

/** 方形画布（100 × 100），图形占宽 86%、居中。underlay 是垫在图形下面的东西（比如一块底色）；不垫就是透明底。 */
function plainIconWrap(inner, underlay = '') {
	const width = 86
	const height = width / ratio
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${underlay}`
		+ `<svg x="${((100 - width) / 2).toFixed(2)}" y="${((100 - height) / 2).toFixed(2)}" width="${width}" height="${height.toFixed(2)}" viewBox="${view}">${inner}</svg></svg>`
}

/**
 * 浏览器标签页图标：透明底、只有图形，用浅色底的那组颜色（标签栏多是浅色的）。
 * （2026-12-16 用户要求 favicon 背景透明，原来和手机图标一样带深色圆角块。）
 */
function plainIconSvg() {
	return plainIconWrap(markInner(colours(false)))
}

/**
 * 手机主屏图标（apple-touch-icon）：和标签页图标是同一个图形、同样占宽 86%，下面垫一块纯白的不透明底。
 * iOS 不支持透明底（透明的地方会变成黑色），图标的圆角也由 iOS 自己裁，所以这里是一整块不透明的方形。
 * （2026-12-16 用户要求去掉深色底、在 iOS 上尽量和标签页图标一致。）
 */
function homeScreenIconSvg() {
	return plainIconWrap(markInner(colours(false)), '<rect width="100" height="100" fill="#FFFFFF"/>')
}

/**
 * 自适应的标签页图标（矢量）：标签栏是浅色时用浅色底那组颜色，深色时换成深色底那组，
 * 这样透明底在深色标签栏上也看得清。支持矢量图标的浏览器（Chrome、Edge、Firefox）用它，其余的用上面的 PNG 和 ICO。
 */
function adaptiveIconSvg() {
	const light = colours(false)
	const dark = colours(true)
	const paint = MARK.stroke ? 'stroke' : 'fill'
	const style = `@media (prefers-color-scheme: dark){.brand-favicon__route{${paint}:url(#brand-dark)}.brand-favicon__dot{fill:${dark.dot}}}`
	const dot = `<circle class="brand-favicon__dot" cx="${MARK.dot.cx}" cy="${MARK.dot.cy}" r="${MARK.dot.r}" fill="${light.dot}"/>`
	return plainIconWrap(`<defs>${gradientDef('brand-light', light)}${gradientDef('brand-dark', dark)}</defs>`
		+ `<style>${style}</style>${markLine('brand-light', ' class="brand-favicon__route"')}${dot}`)
}

/** 图形居中放在深色圆角方块上（512px 图标），图形占方块宽度的 66%。方块是深色的，所以用深色底的那组颜色。 */
function tileSvg() {
	const width = 66
	const height = width / ratio
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="${WARM_BLACK}"/>`
		+ `<svg x="${((100 - width) / 2).toFixed(2)}" y="${((100 - height) / 2).toFixed(2)}" width="${width}" height="${height.toFixed(2)}" viewBox="${view}">${markInner(colours(true))}</svg></svg>`
}

/** 一段文字（预先转好的轮廓）。 */
function wordSvg(word, fill) {
	return word.paths.map(d => `<path fill="${fill}" d="${d}"/>`).join('')
}

/** 图形 + 右边一个小号的 iswink：只在必须读得出名字的地方用（分享图、给搜索引擎的 logo）。 */
function lockup() {
	const markHeight = 96
	const gap = 44
	const word = outlines.lockupWord
	const markWidth = markHeight * ratio
	const wordY = (markHeight - word.height) / 2 + 6
	return {
		width: markWidth + gap + word.width,
		height: markHeight,
		inner: `<svg x="0" y="0" width="${markWidth.toFixed(1)}" height="${markHeight}" viewBox="${view}">${markInner(colours(false))}</svg>`
			+ `<g transform="translate(${(markWidth + gap).toFixed(1)} ${wordY.toFixed(1)})">${wordSvg(word, INK)}</g>`,
	}
}

/** 给搜索引擎看的 logo：图形 + 小号名字，放在 1200 × 400 的白底上（要求白底上不小于 112px）。 */
function logoSvg(lock) {
	const scale = Math.min(1080 / lock.width, 300 / lock.height)
	const width = lock.width * scale
	const height = lock.height * scale
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400"><rect width="1200" height="400" fill="#FFFFFF"/>`
		+ `<svg x="${((1200 - width) / 2).toFixed(1)}" y="${((400 - height) / 2).toFixed(1)}" width="${width.toFixed(1)}" height="${height.toFixed(1)}" viewBox="0 0 ${lock.width.toFixed(1)} ${lock.height}">${lock.inner}</svg></svg>`
}

/** 分享图 1200 × 630：底图（压暗的长城照片）上放图形、两行标题、一条金色短线和站名。照片是暗的，所以图形用深色底的那组颜色。 */
function shareOverlay() {
	const markHeight = 112
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
	<svg x="84" y="118" width="${(markHeight * ratio).toFixed(1)}" height="${markHeight}" viewBox="${view}">${markInner(colours(true))}</svg>
	<g transform="translate(88 258)">${wordSvg(outlines.headline1, IVORY)}</g>
	<g transform="translate(88 334)">${wordSvg(outlines.headline2, IVORY)}</g>
	<rect x="88" y="438" width="56" height="3" fill="${GOLD}"/>
	<g transform="translate(88 462)">${wordSvg(outlines.brandSmall, '#D6D3D1')}</g>
</svg>`
}

/** 浏览器标签页图标文件：里面放 16 / 32 / 48 三档，每一档是一张透明底的 PNG。 */
function faviconIco(frames) {
	const header = Buffer.alloc(6 + 16 * frames.length)
	header.writeUInt16LE(1, 2)
	header.writeUInt16LE(frames.length, 4)
	let offset = header.length
	frames.forEach(({ size, data }, i) => {
		const entry = 6 + i * 16
		header[entry] = size
		header[entry + 1] = size
		header.writeUInt16LE(1, entry + 4)
		header.writeUInt16LE(32, entry + 6)
		header.writeUInt32LE(data.length, entry + 8)
		header.writeUInt32LE(offset, entry + 12)
		offset += data.length
	})
	return Buffer.concat([header, ...frames.map(frame => frame.data)])
}

// ---------- 出成品 ----------
/** 矢量图转成 PNG；给了 size 就缩放成 size × size。 */
function toPng(svg, size) {
	const image = sharp(Buffer.from(svg))
	return (size ? image.resize(size, size) : image).png({ compressionLevel: 9 }).toBuffer()
}

const plain = {}
for (const size of [16, 32, 48])
	plain[size] = await toPng(plainIconSvg(), size)
const lock = lockup()
const files = new Map([
	['public/favicon.ico', faviconIco([16, 32, 48].map(size => ({ size, data: plain[size] })))],
	['public/favicon-16x16.png', plain[16]],
	['public/favicon-32x32.png', plain[32]],
	['public/favicon.svg', Buffer.from(adaptiveIconSvg())],
	['public/apple-touch-icon.png', await toPng(homeScreenIconSvg(), 180)],
	['public/brand/mark-512.png', await toPng(tileSvg(), 512)],
	['public/brand/mark.svg', Buffer.from(markSvg(colours(false)))],
	['public/brand/mark-on-dark.svg', Buffer.from(markSvg(colours(true)))],
	['public/logo.svg', Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lock.width.toFixed(1)} ${lock.height}">${lock.inner}</svg>`)],
	['public/logo.png', await toPng(logoSvg(lock))],
	['public/images/og-default.jpg', await sharp(read('assets/brand/og-background.jpg')).composite([{ input: Buffer.from(shareOverlay()) }]).jpeg({ quality: 88, mozjpeg: true }).toBuffer()],
])

let changed = 0
for (const [file, data] of files) {
	const target = path.join(root, file)
	if (fs.existsSync(target) && fs.readFileSync(target).equals(data))
		continue
	fs.mkdirSync(path.dirname(target), { recursive: true })
	fs.writeFileSync(target, data)
	changed++
}
console.log(`[brand] 图形 ${shapeName}，配色 ${brand.defaultVariant}：${changed ? `重写了 ${changed} 个文件` : `${files.size} 个成品都是最新的`}`)
