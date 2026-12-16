// The final "hand-drawn route w" mark: geometry, outline path, colour variants, tile and lockup.
/* eslint-disable */
// Imported by build.mjs (assets) and proof.mjs (share image); no side effects on import.
import { gold, ink, ivory, wordSvg } from './lib.mjs'
import { bounds, pressureWidths, rotate, sample, smoothChain } from './stroke.mjs'

// 全站默认配色。2026-12-15 用户要求"用旧标志配色（调柔和）替换到页面看看效果"，先换成 legacy；
// 之前用的是 'ink-to-gold'（墨线渐变到金），要换回去改这一行，再重跑 build / proof / emit。
export const DEFAULT_VARIANT = 'legacy-dusk'

// ---------- geometry ----------
// Key points of the hand-drawn w (x, y, smoothness), smoothed into one curve and tilted forward.
const P = (x, y, s = 1) => ({ x, y, s })
const KEY = [P(6, 30), P(30, 70), P(50, 42, 0.6), P(70, 70), P(94, 18)]
const SEGS = rotate(smoothChain(KEY, 1 / 4.5), -6, 50, 45)
const PTS = sample(SEGS, 520)
const STROKE = 16
export const DOT = { r: 13 }
const END = PTS.at(-1)

const BOX = (() => {
	const b = bounds(PTS, STROKE)
	b.maxX = Math.max(b.maxX, END[0] + DOT.r)
	b.minY = Math.min(b.minY, END[1] - DOT.r)
	b.maxY = Math.max(b.maxY, END[1] + DOT.r)
	return b
})()
export const VIEW = `${BOX.minX.toFixed(2)} ${BOX.minY.toFixed(2)} ${(BOX.maxX - BOX.minX).toFixed(2)} ${(BOX.maxY - BOX.minY).toFixed(2)}`
export const RATIO = (BOX.maxX - BOX.minX) / (BOX.maxY - BOX.minY)
export const END_POINT = END

/** Ramer–Douglas–Peucker: drop points that sit within eps of the straight line through their neighbours. */
function rdp(pts, eps) {
	if (pts.length < 3)
		return pts
	const [a, b] = [pts[0], pts[pts.length - 1]]
	const dx = b[0] - a[0]
	const dy = b[1] - a[1]
	const len = Math.hypot(dx, dy) || 1
	let index = 0
	let max = 0
	for (let i = 1; i < pts.length - 1; i++) {
		const d = Math.abs((pts[i][0] - a[0]) * dy - (pts[i][1] - a[1]) * dx) / len
		if (d > max) {
			max = d
			index = i
		}
	}
	if (max <= eps)
		return [a, b]
	return [...rdp(pts.slice(0, index + 1), eps).slice(0, -1), ...rdp(pts.slice(index), eps)]
}

/** Closed outline of the stroke: thick downstrokes, thin upstrokes, pointed at both ends. */
function strokePath() {
	const n = PTS.length
	const radius = (() => {
		return PTS.map((_, i) => {
			const a = PTS[Math.max(0, i - 4)]
			const b = PTS[i]
			const c = PTS[Math.min(n - 1, i + 4)]
			const ab = Math.hypot(b[0] - a[0], b[1] - a[1])
			const bc = Math.hypot(c[0] - b[0], c[1] - b[1])
			const ca = Math.hypot(a[0] - c[0], a[1] - c[1])
			const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
			return area < 1e-6 ? Infinity : ab * bc * ca / (4 * area)
		})
	})()
	const moving = (arr, win) => arr.map((_, i) => {
		let sum = 0
		let count = 0
		for (let j = Math.max(0, i - win); j <= Math.min(n - 1, i + win); j++) {
			sum += arr[j]
			count++
		}
		return sum / count
	})
	const widths = pressureWidths(PTS, STROKE)
	const half = moving(widths.map((w, i) => {
		const t = i / (n - 1)
		const eased = w * Math.min(1, 6 * t + 0.25, 6 * (1 - t) + 0.25)
		return Math.min(eased, 1.25 * radius[i]) / 2
	}), 10)
	const left = []
	const right = []
	for (let i = 0; i < n; i++) {
		const a = PTS[Math.max(0, i - 1)]
		const b = PTS[Math.min(n - 1, i + 1)]
		const dx = b[0] - a[0]
		const dy = b[1] - a[1]
		const len = Math.hypot(dx, dy) || 1
		left.push([PTS[i][0] - dy / len * half[i], PTS[i][1] + dx / len * half[i]])
		right.push([PTS[i][0] + dy / len * half[i], PTS[i][1] - dx / len * half[i]])
	}
	const eps = 0.045
	const l = rdp(left, eps)
	// the right side is walked back from the end to the start, each end closed by a semicircle around the tip
	const r = rdp(right, eps).reverse()
	const f = v => +v.toFixed(2)
	const pts2 = list => list.map(p => `${f(p[0])} ${f(p[1])}`).join('L')
	return `M${pts2(l)}`
		+ `A${f(half[n - 1])} ${f(half[n - 1])} 0 0 0 ${pts2(r.slice(0, 1))}`
		+ `L${pts2(r.slice(1))}`
		+ `A${f(half[0])} ${f(half[0])} 0 0 0 ${pts2(l.slice(0, 1))}Z`
}

export const STROKE_PATH = strokePath()

// ---------- colours ----------
// 橙、粉、紫这一族（旧标志的色系）：三个色标 + 终点圆点
const triad = (orange, pink, violet, dot, mid = 0.5) => ({ stops: [[0, orange], [mid, pink], [1, violet]], dot })
const same = v => ({ light: v, dark: v })

/**
 * 每种配色在浅色底 / 深色底上的色标和终点圆点颜色。
 * 这是单一来源：页面组件、浏览器图标、分享图、带名字的 logo 都从这里生成。
 */
export const PALETTES = {
	// 墨线在最后一段变成金色，接一颗亮金圆点
	'ink-to-gold': {
		note: '墨线在最后一段变成金色，接一颗亮金圆点',
		light: { stops: [[0, ink], [0.6, ink], [1, gold]], dot: '#D3A03A' },
		dark: { stops: [[0, ivory], [0.6, ivory], [1, '#C48A1A']], dot: '#D3A03A' },
	},
	// 墨线 + 金点
	'ink-gold': {
		note: '墨线 + 金点',
		light: { stops: [[0, ink], [1, ink]], dot: gold },
		dark: { stops: [[0, ivory], [1, ivory]], dot: gold },
	},
	// 全金
	'gold': { ...same({ stops: [[0, '#C48A1A'], [1, gold]], dot: gold }), note: '全金' },
	// 旧标志的橙、粉、紫（12-15 的第一档，留作对照）
	'legacy': { ...same(triad('#E89043', '#D0617F', '#6E5BB8', '#5F55B0')), note: '旧标志的橙、粉、紫（12-15 的第一档，留作对照）' },
	// 板 1 杏橙 · 珊瑚 · 薰衣草：整体提亮、降饱和，最轻柔
	'legacy-apricot': { ...same(triad('#EFA05F', '#E58395', '#8F80CF', '#7F6FC6')), note: '板 1 杏橙 · 珊瑚 · 薰衣草：整体提亮、降饱和，最轻柔' },
	// 板 2 陶土 · 藕粉 · 灰紫：饱和度压得最低，偏沉稳
	'legacy-terracotta': { ...same(triad('#D98E62', '#C97F93', '#7B6DB3', '#6E60A6')), note: '板 2 陶土 · 藕粉 · 灰紫：饱和度压得最低，偏沉稳' },
	// 板 3 晚霞：琥珀 · 珊瑚红 · 长春花蓝，紫的一端偏蓝，像黄昏的天空
	'legacy-dusk': { ...same(triad('#E6A355', '#DE8580', '#8792D4', '#7483CC')), note: '板 3 晚霞：琥珀 · 珊瑚红 · 长春花蓝，紫的一端偏蓝，像黄昏的天空' },
}

export const variants = Object.fromEntries(Object.entries(PALETTES).map(([key, v]) => [key, dark => (dark ? v.dark : v.light)]))

let uid = 0

/**
 * Inner markup of the mark. `dark` = drawn on a dark background (the dark line becomes light).
 * `fade` = the start of the line is faint, so it reads as a path walked towards the gold dot.
 */
export function markInner(variant = DEFAULT_VARIANT, { dark = false, fade = false } = {}) {
	const v = variants[variant](dark)
	const id = `route${uid++}`
	const defs = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${BOX.minX.toFixed(2)}" y1="0" x2="${BOX.maxX.toFixed(2)}" y2="0">`
		+ (fade ? `<stop offset="0" stop-color="${dark ? '#A8A29E' : '#8F8983'}"/><stop offset="0.3" stop-color="${v.stops[0][1]}"/>` : '')
		+ v.stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('')
		+ '</linearGradient>'
	return `${defs}<path fill="url(#${id})" d="${STROKE_PATH}"/><circle cx="${END[0].toFixed(2)}" cy="${END[1].toFixed(2)}" r="${DOT.r}" fill="${v.dot}"/>`
}

/** The mark on its own (transparent background). */
export const markSvg = (variant = DEFAULT_VARIANT, options = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW}">${markInner(variant, options)}</svg>`

/** The mark centred on a dark rounded tile (favicon / app icon / avatar). */
export function tileSvg(variant = DEFAULT_VARIANT, { fade = false } = {}) {
	const w = 66
	const h = w / RATIO
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="#24201C"/><svg x="${((100 - w) / 2).toFixed(2)}" y="${((100 - h) / 2).toFixed(2)}" width="${w}" height="${h.toFixed(2)}" viewBox="${VIEW}">${markInner(variant, { dark: true, fade })}</svg></svg>`
}

/** Mark + a small, light "iswink" beside it (used where the name must be readable: share image, search-engine logo). */
export function lockup(variant = DEFAULT_VARIANT, { dark = false, markHeight = 96, nameXHeight = 40, gap = 44, fade = false } = {}) {
	const markWidth = markHeight * RATIO
	const fill = dark ? ivory : ink
	const word = wordSvg('iswink', { wght: 420, scale: nameXHeight / 530, letterFill: fill, dotFill: () => fill, tracking: 10 })
	const width = markWidth + gap + word.width
	const wordY = (markHeight - word.height) / 2 + 6
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width.toFixed(1)} ${markHeight}"><svg x="0" y="0" width="${markWidth.toFixed(1)}" height="${markHeight}" viewBox="${VIEW}">${markInner(variant, { dark, fade })}</svg><g transform="translate(${(markWidth + gap).toFixed(1)} ${wordY.toFixed(1)})">${word.svg}</g></svg>`
	return { svg, width, height: markHeight }
}

export { BOX }
