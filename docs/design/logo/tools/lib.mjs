// Shared helpers for the iswink logo work: outlines from the site font (MiSans Latin VF), palette, rasterizer.
/* eslint-disable */
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import * as fontkit from 'fontkit'

const require = createRequire(import.meta.url)
export const sharp = require('D:/tools/ideaWorkspace/wl-shop/node_modules/.pnpm/sharp@0.34.5/node_modules/sharp/lib/index.js')
export const font = fontkit.openSync('D:/tools/ideaWorkspace/wl-shop/assets/fonts/miSansLatin/MiSansLatinVF.ttf')

// Palette taken from the site (assets/css/var.scss)
export const ink = '#191919'
export const warmBlack = '#24201C'
export const gold = '#A16207'
export const ivory = '#FBF9F6'
export const white = '#FFFFFF'

/**
 * Outlines of a word at a given weight, in font units (1000 upem, y up).
 * Each letter: { ch, contours: [d...], x } where the first contour is the main shape.
 */
export function outlines(word, wght = 520) {
	const f = wght === font.variationAxes.wght.default ? font : font.getVariation({ wght })
	const run = f.layout(word)
	let x = 0
	const letters = run.glyphs.map((g, idx) => {
		const contours = g.path.toSVG().split(/[Zz]/).map(s => s.trim()).filter(Boolean)
		const letter = { ch: word[idx], contours, x, advance: run.positions[idx].xAdvance, bbox: g.bbox }
		x += letter.advance
		return letter
	})
	return { letters, advanceWidth: x, capHeight: f.capHeight, xHeight: f.xHeight }
}

const ARG_COUNT = { M: 2, L: 2, Q: 4, C: 6, H: 1, V: 1, Z: 0 }
const num = v => (+v).toFixed(2).replace(/\.?0+$/, '')

/** Flip y (font units are y-up), scale, and place the baseline at `baseline`. */
function toPage(d, scale, dx, baseline) {
	const tokens = d.match(/[MLQCHVZmlqchvz]|-?[\d.]+/g) || []
	const px = x => num(+x * scale + dx)
	const py = y => num(baseline - +y * scale)
	let out = ''
	let i = 0
	while (i < tokens.length) {
		const cmd = tokens[i++]
		const count = ARG_COUNT[cmd.toUpperCase()] ?? 0
		const a = tokens.slice(i, i + count)
		i += count
		if (cmd === 'M' || cmd === 'L')
			out += `${cmd}${px(a[0])} ${py(a[1])}`
		else if (cmd === 'Q')
			out += `Q${px(a[0])} ${py(a[1])} ${px(a[2])} ${py(a[3])}`
		else if (cmd === 'C')
			out += `C${px(a[0])} ${py(a[1])} ${px(a[2])} ${py(a[3])} ${px(a[4])} ${py(a[5])}`
		else if (cmd === 'H')
			out += `H${px(a[0])}`
		else if (cmd === 'V')
			out += `V${py(a[0])}`
		else
			out += cmd
	}
	return out
}

/**
 * SVG group for a word. Returns { svg, width } in a box where y = 0 is the top of the tallest ink
 * and the box is trimmed to the ink bounds (so the logo aligns optically with other elements).
 * dotFill(i) gives the fill of the i-dots (index = which i), letterFill gives the fill of everything else.
 */
export function wordSvg(word, { wght = 520, scale = 1, letterFill = ink, dotFill = () => letterFill, tracking = 0 } = {}) {
	const { letters } = outlines(word, wght)
	// kerning already applied; tracking adds to each advance
	let shift = 0
	const placed = letters.map((l) => {
		const p = { ...l, x: l.x + shift }
		shift += tracking
		return p
	})
	let minX = Infinity
	let maxX = -Infinity
	let minY = Infinity
	let maxY = -Infinity
	for (const l of placed) {
		minX = Math.min(minX, l.x + l.bbox.minX)
		maxX = Math.max(maxX, l.x + l.bbox.maxX)
		minY = Math.min(minY, l.bbox.minY)
		maxY = Math.max(maxY, l.bbox.maxY)
	}
	const baseline = (maxY - minY) * scale
	let dotIndex = 0
	const paths = placed.map((l) => {
		const dx = (l.x - minX) * scale
		if (l.ch === 'i') {
			const [stem, dot] = l.contours
			const fill = dotFill(dotIndex++)
			return `<path fill="${letterFill}" d="${toPage(stem, scale, dx, baseline)}Z"/>`
				+ `<path fill="${fill}" d="${toPage(dot, scale, dx, baseline)}Z"/>`
		}
		return l.contours.map(d => `<path fill="${letterFill}" d="${toPage(d, scale, dx, baseline)}Z"/>`).join('')
	})
	return { svg: paths.join(''), width: (maxX - minX) * scale, height: (maxY - minY) * scale, baseline }
}

/** Rasterize an SVG string to PNG bytes. */
export async function raster(svg, width) {
	return sharp(Buffer.from(svg)).resize({ width }).png().toBuffer()
}

/** Write an SVG file and a PNG preview next to it. */
export async function save(name, svg, width = 800) {
	const { fs } = await import('node:fs')
	fs.writeFileSync(`${name}.svg`, svg)
	const png = await sharp(Buffer.from(svg)).resize({ width }).png().toBuffer()
	fs.writeFileSync(`${name}.png`, png)
	return `${name}.png`
}
