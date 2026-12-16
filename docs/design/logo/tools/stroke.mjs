// Toolkit for the route-w mark: smooth centrelines through key points, monoline or variable-width outlines.
/* eslint-disable */
import { gold, ivory, sharp, warmBlack, white } from './lib.mjs'

/** Smooth cubic-bezier chain through key points (Catmull-Rom). s = smoothness per point (1 smooth, 0 sharp corner). */
export function smoothChain(points, k = 1 / 6.5) {
	const tangent = (i) => {
		const p = points[i]
		if (p.s === 0)
			return [0, 0]
		const prev = points[Math.max(0, i - 1)]
		const next = points[Math.min(points.length - 1, i + 1)]
		const s = p.s ?? 1
		return [(next.x - prev.x) * k * s, (next.y - prev.y) * k * s]
	}
	const segs = []
	for (let i = 0; i < points.length - 1; i++) {
		const p0 = points[i]
		const p1 = points[i + 1]
		const t0 = tangent(i)
		const t1 = tangent(i + 1)
		segs.push([p0.x, p0.y, p0.x + t0[0], p0.y + t0[1], p1.x - t1[0], p1.y - t1[1], p1.x, p1.y])
	}
	return segs
}

const bez = (a, b, c, d, t) => {
	const u = 1 - t
	return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
}

/** Rotate a bezier chain around a centre (degrees; negative = tilts up to the right). */
export function rotate(segs, deg, cx = 50, cy = 45) {
	const r = deg * Math.PI / 180
	const cos = Math.cos(r)
	const sin = Math.sin(r)
	const one = v => [cx + (v[0] - cx) * cos - (v[1] - cy) * sin, cy + (v[0] - cx) * sin + (v[1] - cy) * cos]
	return segs.map(s => [...one([s[0], s[1]]), ...one([s[2], s[3]]), ...one([s[4], s[5]]), ...one([s[6], s[7]])])
}

/** Sample a bezier chain into n points. */
export function sample(segs, n = 160) {
	const pts = []
	const per = Math.ceil(n / segs.length)
	for (const [x0, y0, x1, y1, x2, y2, x3, y3] of segs) {
		for (let i = 0; i < per; i++) {
			const t = i / per
			pts.push([bez(x0, x1, x2, x3, t), bez(y0, y1, y2, y3, t)])
		}
	}
	pts.push([segs.at(-1)[6], segs.at(-1)[7]])
	return pts
}

/** Closed outline of a stroke with a width that varies along the line (widthFn(t, pt) -> px). */
export function outline(pts, widthFn) {
	const n = pts.length
	const tangent = pts.map((_, i) => {
		const a = pts[Math.max(0, i - 1)]
		const b = pts[Math.min(n - 1, i + 1)]
		const dx = b[0] - a[0]
		const dy = b[1] - a[1]
		const len = Math.hypot(dx, dy) || 1
		return [dx / len, dy / len]
	})
	// radius of curvature and turn direction at each sample
	const radius = pts.map((_, i) => {
		const a = pts[Math.max(0, i - 4)]
		const b = pts[i]
		const c = pts[Math.min(n - 1, i + 4)]
		const ab = Math.hypot(b[0] - a[0], b[1] - a[1])
		const bc = Math.hypot(c[0] - b[0], c[1] - b[1])
		const ca = Math.hypot(a[0] - c[0], a[1] - c[1])
		const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
		return area < 1e-6 ? Infinity : ab * bc * ca / (4 * area)
	})
	const turn = tangent.map((_, i) => {
		const t0 = tangent[Math.max(0, i - 2)]
		const t1 = tangent[Math.min(n - 1, i + 2)]
		return t0[0] * t1[1] - t0[1] * t1[0]
	})
	const moving = (arr, win) => arr.map((_, i) => {
		let sum = 0
		let count = 0
		for (let j = Math.max(0, i - win); j <= Math.min(n - 1, i + win); j++) {
			sum += arr[j]
			count++
		}
		return sum / count
	})
	// the line is kept thinner than the local bend radius so the outline never folds, then the pinch is smoothed out
	const half = moving(pts.map((p, i) => Math.min(widthFn(i / (n - 1), p), 1.5 * radius[i]) / 2), 7)
	const left = []
	const right = []
	for (let i = 0; i < n; i++) {
		const [tx, ty] = tangent[i]
		const nx = -ty
		const ny = tx
		left.push([pts[i][0] + nx * half[i], pts[i][1] + ny * half[i]])
		right.push([pts[i][0] - nx * half[i], pts[i][1] - ny * half[i]])
	}
	const f = v => v.toFixed(2)
	const w0 = half[0]
	const w1 = half[n - 1]
	// both caps run from the lower side to the upper side around the tip (sweep 0 in y-down coords)
	return `M${f(left[0][0])} ${f(left[0][1])}`
		+ left.slice(1).map(p => `L${f(p[0])} ${f(p[1])}`).join('')
		+ `A${f(w1)} ${f(w1)} 0 0 0 ${f(right[n - 1][0])} ${f(right[n - 1][1])}`
		+ right.slice(0, -1).reverse().map(p => `L${f(p[0])} ${f(p[1])}`).join('')
		+ `A${f(w0)} ${f(w0)} 0 0 0 ${f(left[0][0])} ${f(left[0][1])}Z`
}

/** Path string of the centreline itself (for a plain stroked line). */
export function centrePath(segs) {
	const f = v => v.toFixed(2)
	return `M${f(segs[0][0])} ${f(segs[0][1])}` + segs.map(s => `C${f(s[2])} ${f(s[3])} ${f(s[4])} ${f(s[5])} ${f(s[6])} ${f(s[7])}`).join('')
}

/** Ink bounds of a set of points plus a radius. */
export function bounds(pts, pad = 0) {
	const xs = pts.map(p => p[0])
	const ys = pts.map(p => p[1])
	return { minX: Math.min(...xs) - pad, minY: Math.min(...ys) - pad, maxX: Math.max(...xs) + pad, maxY: Math.max(...ys) + pad }
}

let uid = 0

/** Radius of curvature at each sample of a polyline. */
export function curvatureRadius(pts, span = 4) {
	const n = pts.length
	return pts.map((_, i) => {
		const a = pts[Math.max(0, i - span)]
		const b = pts[i]
		const c = pts[Math.min(n - 1, i + span)]
		const ab = Math.hypot(b[0] - a[0], b[1] - a[1])
		const bc = Math.hypot(c[0] - b[0], c[1] - b[1])
		const ca = Math.hypot(a[0] - c[0], a[1] - c[1])
		const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
		return area < 1e-6 ? Infinity : ab * bc * ca / (4 * area)
	})
}

/**
 * Width at each sample of a calligraphic stroke: thin upstrokes, thick downstrokes, softened so the edge stays soft,
 * and thinner through tight bends the way a pen eases off where it turns.
 */
export function pressureWidths(pts, stroke) {
	const n = pts.length
	const dirs = pts.map((_, i) => {
		const a = pts[Math.max(0, i - 1)]
		const b = pts[Math.min(n - 1, i + 1)]
		const dx = b[0] - a[0]
		const dy = b[1] - a[1]
		return dy / (Math.hypot(dx, dy) || 1)
	})
	const win = 14
	const radius = curvatureRadius(pts)
	return dirs.map((_, i) => {
		let sum = 0
		let count = 0
		for (let j = Math.max(0, i - win); j <= Math.min(n - 1, i + win); j++) {
			sum += Math.max(0, dirs[j])
			count++
		}
		return stroke * (0.62 + 0.5 * (sum / count)) * (0.78 + 0.22 * Math.min(1, radius[i] / 24))
	})
}

/**
 * SVG markup for a route line in the default colour (dark line turning gold at the end + bright gold dot).
 * shape.pieces: optional [[t0, t1], ...] ranges of the line to draw (gaps between them read as a trail / footsteps).
 */
export function routeMarkup(shape, { style = 'monoline', dark = false } = {}) {
	const id = `r${uid++}`
	const stroke = shape.stroke ?? 13
	const pts = shape.pts
	const n = pts.length
	const end = pts.at(-1)
	const dotR = shape.dotR ?? 13
	const dx = shape.dot?.[0] ?? 0
	const dy = shape.dot?.[1] ?? 0
	const line = dark ? ivory : '#191919'
	// optional fade-in at the start of the line: the path behind grows faint, the gold end is where you are heading
	const fade = shape.fade ? (dark ? shape.fade[1] : shape.fade[0]) : null
	const grad = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${shape.gx0}" y1="0" x2="${shape.gx1}" y2="0">`
		+ (fade ? `<stop offset="0" stop-color="${fade}"/><stop offset="0.3" stop-color="${line}"/>` : `<stop offset="0" stop-color="${line}"/>`)
		+ `<stop offset="0.6" stop-color="${line}"/><stop offset="1" stop-color="${dark ? '#C48A1A' : gold}"/></linearGradient>`
	const pieces = shape.pieces || [[0, 1]]
	const f = v => v.toFixed(2)
	const widths = pressureWidths(pts, stroke)
	let body
	if (style === 'monoline') {
		const d = pieces.map(([a, b]) => {
			const i0 = Math.round(a * (n - 1))
			const i1 = Math.round(b * (n - 1))
			return `M${f(pts[i0][0])} ${f(pts[i0][1])}` + pts.slice(i0 + 1, i1 + 1).map(p => `L${f(p[0])} ${f(p[1])}`).join('')
		}).join('')
		body = `<path d="${d}" fill="none" stroke="url(#${id})" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>`
	}
	else {
		body = pieces.map(([a, b]) => {
			const i0 = Math.round(a * (n - 1))
			const i1 = Math.round(b * (n - 1))
			const slice = pts.slice(i0, i1 + 1)
			const widthAt = (t) => {
				const i = i0 + Math.round(t * (slice.length - 1))
				const g = i / (n - 1)
				const v = style === 'brush' ? stroke * (1.08 - 0.62 * g * g) : widths[i]
				// pointed at the two ends of the whole line
				return v * Math.min(1, 6 * g + 0.25, 6 * (1 - g) + 0.25)
			}
			return `<path d="${outline(slice, widthAt)}" fill="url(#${id})"/>`
		}).join('')
	}
	return `${grad}${body}<circle cx="${(end[0] + dx).toFixed(2)}" cy="${(end[1] + dy).toFixed(2)}" r="${dotR}" fill="#D3A03A"/>`
}

/** Wrap markup in an svg with a viewBox. */
export const wrap = (inner, box, size, x = 0, y = 0) => `<svg x="${x}" y="${y}" width="${size * (box.maxX - box.minX) / (box.maxY - box.minY)}" height="${size}" viewBox="${box.minX.toFixed(2)} ${box.minY.toFixed(2)} ${(box.maxX - box.minX).toFixed(2)} ${(box.maxY - box.minY).toFixed(2)}">${inner}</svg>`

export { sharp, warmBlack, white, gold, ivory }
