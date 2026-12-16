// Build every iswink logo asset for the hand-drawn "route w" mark.
/* eslint-disable */
// Usage: node build.mjs          -> writes ./out/*
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { sharp, white } from './lib.mjs'
import { DEFAULT_VARIANT, lockup, markInner, markSvg, PALETTES, RATIO, tileSvg, VIEW } from './mark.mjs'

// re-exported for proof.mjs / proposal.mjs
export { DEFAULT_VARIANT, lockup, markInner, markSvg, PALETTES, RATIO, tileSvg, VIEW }

async function main() {
	fs.mkdirSync('out', { recursive: true })
	fs.writeFileSync('out/route-w.svg', markSvg())
	fs.writeFileSync('out/route-w-ivory.svg', markSvg(DEFAULT_VARIANT, { dark: true }))
	fs.writeFileSync('out/mark.svg', tileSvg())

	const raster = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer()
	for (const s of [16, 32, 48, 64, 128, 180, 512])
		fs.writeFileSync(s === 180 ? 'out/apple-touch-icon.png' : `out/mark-${s}.png`, await raster(tileSvg(), s))

	// favicon.ico: 16 + 32 + 48, PNG-compressed frames (read by every current browser)
	const frames = []
	for (const s of [16, 32, 48])
		frames.push({ s, data: await raster(tileSvg(), s) })
	const header = Buffer.alloc(6 + 16 * frames.length)
	header.writeUInt16LE(1, 2)
	header.writeUInt16LE(frames.length, 4)
	let offset = header.length
	frames.forEach((f, i) => {
		const e = 6 + i * 16
		header[e] = f.s
		header[e + 1] = f.s
		header.writeUInt16LE(1, e + 4)
		header.writeUInt16LE(32, e + 6)
		header.writeUInt32LE(f.data.length, e + 8)
		header.writeUInt32LE(offset, e + 12)
		offset += f.data.length
	})
	fs.writeFileSync('out/favicon.ico', Buffer.concat([header, ...frames.map(f => f.data)]))

	// logo for the organisation schema: mark + name on white, 1200 x 400 (search engines need >= 112px on white)
	const lock = lockup()
	const scale = Math.min(1080 / lock.width, 300 / lock.height)
	const lw = lock.width * scale
	const lh = lock.height * scale
	const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400"><rect width="1200" height="400" fill="${white}"/><svg x="${((1200 - lw) / 2).toFixed(1)}" y="${((400 - lh) / 2).toFixed(1)}" width="${lw.toFixed(1)}" height="${lh.toFixed(1)}" viewBox="0 0 ${lock.width.toFixed(1)} ${lock.height}">${lock.svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></svg>`
	fs.writeFileSync('out/logo.svg', lock.svg)
	fs.writeFileSync('out/logo.png', await sharp(Buffer.from(logo)).png({ compressionLevel: 9 }).toBuffer())
	console.log('viewBox', VIEW, 'ratio', RATIO.toFixed(3))
	console.log('assets written to out/:', fs.readdirSync('out').filter(f => /route|^mark|favicon|apple|^logo/.test(f)).join(', '))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
	await main()
