// pnpm brand。页头、页脚、图标与分享图共用 assets/brand/iswink 的矢量源。
import { Buffer } from 'node:buffer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('..', import.meta.url))
function read(file) {
	return fs.readFileSync(path.join(root, file))
}
function json(file) {
	return JSON.parse(read(file))
}

const outlines = json('assets/brand/text-outlines.json')
const light = read('assets/brand/iswink/mark.svg').toString().trim()
const dark = read('assets/brand/iswink/mark-inverse.svg').toString().trim()
const wordmark = read('assets/brand/iswink/iswink.svg').toString().trim()
const inverse = read('assets/brand/iswink/iswink-inverse.svg').toString().trim()
const IVORY = '#FDFCF8'
const GOLD = '#D59437'

function icon(background = '', adaptive = false) {
	const size = background ? 76 : 96
	const offset = (100 - size) / 2
	const layer = (source, name) => source.replace('<svg ', `<svg class="${name}" x="${offset}" y="${offset}" width="${size}" height="${size}" `)
	const style = '<style>.dark{display:none}@media(prefers-color-scheme:dark){.light{display:none}.dark{display:block}}</style>'
	return `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">${
		background ? `<rect width="100" height="100" rx="${background === 'white' ? 0 : 22}" fill="${background}"/>` : ''
	}${adaptive ? style + layer(dark, 'dark') : ''
	}${layer(background === '#103C35' ? dark : light, 'light')
	}</svg>`
}

function wordSvg(word, fill) {
	return word.paths.map(d => `<path fill="${fill}" d="${d}"/>`).join('')
}

function logoSvg() {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400"><rect width="1200" height="400" fill="white"/>${
		wordmark.replace('<svg ', '<svg x="60" y="50" width="1080" height="300" ')}</svg>`
}

function shareOverlay() {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
	${dark.replace('<svg ', '<svg x="84" y="118" width="135" height="112" ')}
	<g transform="translate(88 258)">${wordSvg(outlines.headline1, IVORY)}</g>
	<g transform="translate(88 334)">${wordSvg(outlines.headline2, IVORY)}</g>
	<rect x="88" y="438" width="56" height="3" fill="${GOLD}"/>
	${inverse.replace('<svg ', '<svg x="86" y="458" width="120" height="46" ')}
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
	plain[size] = await toPng(icon(), size)
const files = new Map([
	['public/favicon.ico', faviconIco([16, 32, 48].map(size => ({ size, data: plain[size] })))],
	['public/favicon-16x16.png', plain[16]],
	['public/favicon-32x32.png', plain[32]],
	['public/favicon.svg', Buffer.from(icon('', true))],
	['public/apple-touch-icon.png', await toPng(icon('white'), 180)],
	['public/brand/mark-512.png', await toPng(icon('#103C35'), 512)],
	['public/brand/mark.svg', Buffer.from(light)],
	['public/brand/mark-on-dark.svg', Buffer.from(dark)],
	['public/logo.svg', Buffer.from(wordmark)],
	['public/logo.png', await toPng(logoSvg())],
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
console.log(`[brand] wink v2：${changed ? `重写了 ${changed} 个文件` : `${files.size} 个成品都是最新的`}`)
