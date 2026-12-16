// Compose the default share image (1200 x 630) with the route-w mark. Usage: node proof.mjs
/* eslint-disable */
import fs from 'node:fs'
import { gold, ivory, outlines, sharp, warmBlack, white } from './lib.mjs'
import { DEFAULT_VARIANT, markInner, RATIO, VIEW } from './build.mjs'

/** Text as outlines in the site font, so the image never depends on fonts installed on a machine. */
export function textSvg(text, { size = 40, wght = 380, fill = ivory, tracking = 0 } = {}) {
	const scale = size / 1000
	const { letters } = outlines(text, wght)
	const minX = Math.min(...letters.map(l => l.x + l.bbox.minX))
	const maxY = Math.max(...letters.map(l => l.bbox.maxY))
	const baseline = Math.round(maxY * scale) + 2
	const count = { M: 2, L: 2, Q: 4, C: 6, H: 1, V: 1 }
	const paths = letters.map((l, idx) => {
		const shift = tracking * idx
		const X = v => (v * scale + shift + l.x * scale - minX * scale).toFixed(2)
		const Y = v => (baseline - v * scale).toFixed(2)
		const d = l.contours.map((c) => {
			const tokens = c.match(/[MLQCHV]|-?[\d.]+/g) || []
			let out = ''
			let i = 0
			while (i < tokens.length) {
				const cmd = tokens[i++]
				const a = tokens.slice(i, i + count[cmd]).map(Number)
				i += count[cmd]
				if (cmd === 'M' || cmd === 'L')
					out += `${cmd}${X(a[0])} ${Y(a[1])}`
				else if (cmd === 'Q')
					out += `Q${X(a[0])} ${Y(a[1])} ${X(a[2])} ${Y(a[3])}`
				else if (cmd === 'C')
					out += `C${X(a[0])} ${Y(a[1])} ${X(a[2])} ${Y(a[3])} ${X(a[4])} ${Y(a[5])}`
			}
			return out
		}).join('')
		return `<path fill="${fill}" d="${d}"/>`
	}).join('')
	const last = letters.at(-1)
	return { svg: paths, width: Math.round(tracking * (letters.length - 1) + (last.x + last.advance) * scale) }
}

// ---------- default share image ----------
const photoFile = 'great-wall.jpg'
if (!fs.existsSync(photoFile)) {
	const res = await fetch('https://img.iswink.com/trips/beijing-great-wall-mountains-1600.jpg')
	fs.writeFileSync(photoFile, Buffer.from(await res.arrayBuffer()))
}
const W = 1200
const H = 630
const photo = await sharp(photoFile).resize(W, H, { fit: 'cover', position: 'centre' }).toBuffer()

const markH = 112
const markW = markH * RATIO
const line1 = textSvg('Private China trips,', { size: 58 })
const line2 = textSvg('planned around you', { size: 58 })
const name = textSvg('iswink', { size: 24, fill: '#D6D3D1', tracking: 12 })

const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
	<defs>
		<linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#1C1917" stop-opacity="0.93"/>
			<stop offset="0.40" stop-color="#1C1917" stop-opacity="0.66"/>
			<stop offset="0.74" stop-color="#1C1917" stop-opacity="0.10"/>
			<stop offset="1" stop-color="#1C1917" stop-opacity="0"/>
		</linearGradient>
		<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0.55" stop-color="#1C1917" stop-opacity="0"/>
			<stop offset="1" stop-color="#1C1917" stop-opacity="0.45"/>
		</linearGradient>
	</defs>
	<rect width="${W}" height="${H}" fill="url(#shade)"/>
	<rect width="${W}" height="${H}" fill="url(#floor)"/>
	<svg x="84" y="118" width="${markW.toFixed(1)}" height="${markH}" viewBox="${VIEW}">${markInner(DEFAULT_VARIANT, { dark: true })}</svg>
	<g transform="translate(88 258)">${line1.svg}</g>
	<g transform="translate(88 334)">${line2.svg}</g>
	<rect x="88" y="438" width="56" height="3" fill="${gold}"/>
	<g transform="translate(88 462)">${name.svg}</g>
</svg>`
const og = await sharp(photo).composite([{ input: Buffer.from(overlay) }]).jpeg({ quality: 88, mozjpeg: true }).toBuffer()
fs.mkdirSync('out', { recursive: true })
fs.writeFileSync('out/og-default.jpg', og)
console.log('og-default.jpg', W, 'x', H, (og.length / 1024).toFixed(0), 'KB')

// ---------- large proofs on light and dark (mark + small name) ----------
const proof = (dark) => {
	const h = 200
	const w = h * RATIO
	const word = textSvg('iswink', { size: 44, wght: 420, fill: dark ? ivory : '#191919', tracking: 10 })
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="360" viewBox="0 0 1200 360"><rect width="1200" height="360" fill="${dark ? warmBlack : white}"/><svg x="120" y="80" width="${w.toFixed(1)}" height="${h}" viewBox="${VIEW}">${markInner(DEFAULT_VARIANT, { dark })}</svg><g transform="translate(${(120 + w + 70).toFixed(1)} 150)">${word.svg}</g></svg>`
}
for (const [dark, n] of [[false, 'light'], [true, 'dark']]) {
	fs.writeFileSync(`out/proof-mark-${n}.svg`, proof(dark))
	fs.writeFileSync(`out/proof-mark-${n}.png`, await sharp(Buffer.from(proof(dark))).png().toBuffer())
}
