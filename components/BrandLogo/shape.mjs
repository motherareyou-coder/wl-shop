// iswink 品牌标识的形状。
// 页面组件（同目录的 index.vue）和成品生成脚本（scripts/build-brand-assets.mjs）都从这里取形状，形状只在这个文件里定。
// 一共两种图形，全站用哪一种由 brand-mark.json 的 defaultShape 决定：
//   route        「线路 w」：一条等粗的圆头折线画出 w，终点一颗圆点（在用）
//   handwritten  「手写的 w」：一笔写成、下笔粗提笔细的 w（备选）
// 两种图形导出的是同一组数据，颜色在 brand-mark.json 里：
//   viewBox   外框（图形实际占到的范围）
//   gradient  线上渐变的范围。route 沿着线从左到右铺开；handwritten 按图形自己的坐标从最左端到最右端
//   dot       终点圆点
//   stroke    线本身是"一条描边的线"（route）：路径 d 和线宽
//   fill      线本身是"一条有粗细的笔画轮廓"，整块填色（handwritten）
// 坐标系和 SVG 一样：x 向右、y 向下，画面约 100 × 100。

// ======================================================================
// 线路 w
// ======================================================================

// ---------- 可调参数 ----------
// 折线经过的五个点 [x, y]：起笔、第一个谷底、中间的峰、第二个谷底、收笔
const ROUTE_POINTS = [[13, 30], [31, 72], [50, 47], [69, 72], [86, 30]]
const ROUTE_STROKE = 14 // 线有多粗（整条线一样粗）
const ROUTE_DOT_RADIUS = 13 // 终点圆点的半径
// ---------- 以下是计算 ----------

function routeMark() {
	const xs = ROUTE_POINTS.map(p => p[0])
	const ys = ROUTE_POINTS.map(p => p[1])
	const end = ROUTE_POINTS.at(-1)
	// 外框 = 线和圆点实际占到的范围：线的两侧各让出半个线宽，圆点让出半径
	const left = Math.min(...xs) - ROUTE_STROKE / 2
	const top = Math.min(Math.min(...ys) - ROUTE_STROKE / 2, end[1] - ROUTE_DOT_RADIUS)
	const right = Math.max(Math.max(...xs) + ROUTE_STROKE / 2, end[0] + ROUTE_DOT_RADIUS)
	const bottom = Math.max(Math.max(...ys) + ROUTE_STROKE / 2, end[1] + ROUTE_DOT_RADIUS)
	return {
		viewBox: { x: left, y: top, w: right - left, h: bottom - top },
		gradient: { units: 'objectBoundingBox', x1: 0, y1: 0, x2: 1, y2: 0 },
		dot: { cx: end[0], cy: end[1], r: ROUTE_DOT_RADIUS },
		stroke: { d: `M${ROUTE_POINTS.map(p => p.join(' ')).join('L')}`, width: ROUTE_STROKE },
	}
}

// ======================================================================
// 手写的 w
// ======================================================================

// ---------- 可调参数 ----------
// 关键点 [x, y, 平滑度]：起笔、第一个谷底、中间的峰、第二个谷底、收笔。平滑度 1 是圆滑过渡，越小越接近尖角
const KEY = [[6, 30, 1], [30, 70, 1], [50, 42, 0.6], [70, 70, 1], [94, 18, 1]]
const CURVE = 1 / 4.5 // 曲线弯得多开：越大越圆
const TILT = -6 // 整体倾角（度），负数是向前倾
const STROKE = 16 // 线最粗的地方有多粗
const DOT_RADIUS = 13 // 终点圆点的半径
// ---------- 以下是计算 ----------

/** 把关键点连成一串平滑的三次曲线（Catmull-Rom）。 */
function smoothChain(points, k) {
	const tangent = (i) => {
		const p = points[i]
		if (p.s === 0)
			return [0, 0]
		const prev = points[Math.max(0, i - 1)]
		const next = points[Math.min(points.length - 1, i + 1)]
		const s = p.s ?? 1
		return [(next.x - prev.x) * k * s, (next.y - prev.y) * k * s]
	}
	const segments = []
	for (let i = 0; i < points.length - 1; i++) {
		const p0 = points[i]
		const p1 = points[i + 1]
		const t0 = tangent(i)
		const t1 = tangent(i + 1)
		segments.push([p0.x, p0.y, p0.x + t0[0], p0.y + t0[1], p1.x - t1[0], p1.y - t1[1], p1.x, p1.y])
	}
	return segments
}

function bez(a, b, c, d, t) {
	const u = 1 - t
	return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
}

/** 把一串曲线绕某个点旋转（度）。 */
function rotate(segments, deg, cx, cy) {
	const r = deg * Math.PI / 180
	const cos = Math.cos(r)
	const sin = Math.sin(r)
	const one = v => [cx + (v[0] - cx) * cos - (v[1] - cy) * sin, cy + (v[0] - cx) * sin + (v[1] - cy) * cos]
	return segments.map(s => [...one([s[0], s[1]]), ...one([s[2], s[3]]), ...one([s[4], s[5]]), ...one([s[6], s[7]])])
}

/** 把一串曲线取成 n 个点。 */
function sample(segments, n) {
	const points = []
	const per = Math.ceil(n / segments.length)
	for (const [x0, y0, x1, y1, x2, y2, x3, y3] of segments) {
		for (let i = 0; i < per; i++) {
			const t = i / per
			points.push([bez(x0, x1, x2, x3, t), bez(y0, y1, y2, y3, t)])
		}
	}
	points.push([segments.at(-1)[6], segments.at(-1)[7]])
	return points
}

/** 折线上每个点处的弯曲半径（越急越小；直线是无穷大）。 */
function curvatureRadius(points, span = 4) {
	const n = points.length
	return points.map((_, i) => {
		const a = points[Math.max(0, i - span)]
		const b = points[i]
		const c = points[Math.min(n - 1, i + span)]
		const ab = Math.hypot(b[0] - a[0], b[1] - a[1])
		const bc = Math.hypot(c[0] - b[0], c[1] - b[1])
		const ca = Math.hypot(a[0] - c[0], a[1] - c[1])
		const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
		return area < 1e-6 ? Number.POSITIVE_INFINITY : ab * bc * ca / (4 * area)
	})
}

/**
 * 像用笔写出来的一条线：向下的笔画粗、向上的笔画细，转弯越急线越细（笔到拐弯处会提起来一点）。
 * 返回折线上每个点的线宽。
 */
function penWidths(points, stroke) {
	const n = points.length
	const dirs = points.map((_, i) => {
		const a = points[Math.max(0, i - 1)]
		const b = points[Math.min(n - 1, i + 1)]
		const dx = b[0] - a[0]
		const dy = b[1] - a[1]
		return dy / (Math.hypot(dx, dy) || 1)
	})
	const win = 14
	const radius = curvatureRadius(points)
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

/** Ramer–Douglas–Peucker：去掉落在相邻两点连线附近、不影响形状的点，路径短一些。 */
function simplify(points, eps) {
	if (points.length < 3)
		return points
	const a = points[0]
	const b = points[points.length - 1]
	const dx = b[0] - a[0]
	const dy = b[1] - a[1]
	const len = Math.hypot(dx, dy) || 1
	let index = 0
	let max = 0
	for (let i = 1; i < points.length - 1; i++) {
		const d = Math.abs((points[i][0] - a[0]) * dy - (points[i][1] - a[1]) * dx) / len
		if (d > max) {
			max = d
			index = i
		}
	}
	if (max <= eps)
		return [a, b]
	return [...simplify(points.slice(0, index + 1), eps).slice(0, -1), ...simplify(points.slice(index), eps)]
}

/** 这条线的闭合轮廓：沿左缘过去，绕过笔尖，沿右缘回来，再绕过起笔处。 */
function outlinePath(points, stroke) {
	const n = points.length
	const radius = curvatureRadius(points)
	const moving = (arr, win) => arr.map((_, i) => {
		let sum = 0
		let count = 0
		for (let j = Math.max(0, i - win); j <= Math.min(n - 1, i + win); j++) {
			sum += arr[j]
			count++
		}
		return sum / count
	})
	// 线宽不超过弯过来所需的空间，免得急弯处的轮廓叠到自己；两端收尖
	const widths = penWidths(points, stroke)
	const half = moving(widths.map((w, i) => {
		const t = i / (n - 1)
		const eased = w * Math.min(1, 6 * t + 0.25, 6 * (1 - t) + 0.25)
		return Math.min(eased, 1.25 * radius[i]) / 2
	}), 10)
	const left = []
	const right = []
	for (let i = 0; i < n; i++) {
		const a = points[Math.max(0, i - 1)]
		const b = points[Math.min(n - 1, i + 1)]
		const dx = b[0] - a[0]
		const dy = b[1] - a[1]
		const len = Math.hypot(dx, dy) || 1
		left.push([points[i][0] - dy / len * half[i], points[i][1] + dx / len * half[i]])
		right.push([points[i][0] + dy / len * half[i], points[i][1] - dx / len * half[i]])
	}
	const l = simplify(left, 0.045)
	const r = simplify(right, 0.045).reverse()
	const f = v => +v.toFixed(2)
	const pts = list => list.map(p => `${f(p[0])} ${f(p[1])}`).join('L')
	return `M${pts(l)}`
		+ `A${f(half[n - 1])} ${f(half[n - 1])} 0 0 0 ${pts(r.slice(0, 1))}`
		+ `L${pts(r.slice(1))}`
		+ `A${f(half[0])} ${f(half[0])} 0 0 0 ${pts(l.slice(0, 1))}Z`
}

/** 图形实际占到的范围（含线宽和圆点）。 */
function inkBox(points, stroke) {
	const xs = points.map(p => p[0])
	const ys = points.map(p => p[1])
	const end = points.at(-1)
	const minX = Math.min(...xs) - stroke
	const minY = Math.min(Math.min(...ys) - stroke, end[1] - DOT_RADIUS)
	const maxX = Math.max(Math.max(...xs) + stroke, end[0] + DOT_RADIUS)
	const maxY = Math.max(Math.max(...ys) + stroke, end[1] + DOT_RADIUS)
	const f = v => +v.toFixed(2)
	return { x: f(minX), y: f(minY), w: f(maxX - minX), h: f(maxY - minY) }
}

function handwrittenMark() {
	const points = sample(rotate(smoothChain(KEY.map(([x, y, s = 1]) => ({ x, y, s })), CURVE), TILT, 50, 45), 520)
	const end = points.at(-1)
	const viewBox = inkBox(points, STROKE)
	return {
		viewBox,
		gradient: { units: 'userSpaceOnUse', x1: viewBox.x, y1: 0, x2: Number((viewBox.x + viewBox.w).toFixed(2)), y2: 0 },
		dot: { cx: +end[0].toFixed(2), cy: +end[1].toFixed(2), r: DOT_RADIUS },
		fill: outlinePath(points, STROKE),
	}
}

// ======================================================================

/** 把一组数据和它里面的子对象都冻结，免得被无意中改掉。 */
function freeze(object) {
	return Object.freeze(Object.fromEntries(
		Object.entries(object).map(([key, value]) => [key, value && typeof value === 'object' ? Object.freeze(value) : value]),
	))
}

/** 全部图形。键名就是 brand-mark.json 里 defaultShape 可以填的名字。 */
export const SHAPES = Object.freeze({
	route: freeze(routeMark()),
	handwritten: freeze(handwrittenMark()),
})
