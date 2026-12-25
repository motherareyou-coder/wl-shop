// 风景层只绘制装饰，不接管轮播计时、暂停或页面可见性。
export function createSceneryPainter(canvas: HTMLCanvasElement, effect: 'snow' | 'river') {
	const ctx = canvas.getContext('2d')
	if (!ctx)
		return

	// 固定各层的位置，切换尺寸、暂停和继续时仍是同一批雪花和水纹。
	let seed = 3471
	function random() {
		seed = seed * 16807 % 2147483647
		return seed / 2147483647
	}
	const particles = Array.from({ length: effect === 'snow' ? 630 : 270 }, () => ({
		x: random(),
		y: random(),
		phase: random() * 2 * Math.PI,
		depth: random() ** 3,
	}))
	const mod = (n: number) => n - Math.floor(n)
	const spot = document.createElement('canvas')
	spot.width = spot.height = 32
	const brush = spot.getContext('2d')!
	const fade = brush.createRadialGradient(16, 16, 0, 16, 16, 16)
	fade.addColorStop(0, 'white')
	fade.addColorStop(0.42, 'rgba(255,255,255,.8)')
	fade.addColorStop(1, 'rgba(255,255,255,0)')
	brush.fillStyle = fade
	brush.fillRect(0, 0, 32, 32)

	return (time: number) => {
		const ratio = Math.min(devicePixelRatio || 1, 1.5)
		const w = Math.round(canvas.clientWidth * ratio)
		const h = Math.round(canvas.clientHeight * ratio)
		if (!w || !h)
			return
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w
			canvas.height = h
		}
		ctx.clearRect(0, 0, w, h)
		ctx.save()
		if (effect === 'snow') {
			const gust = time + 0.25 * Math.sin(time * 1.3)
			for (const { x, y, depth, phase } of particles) {
				const r = (0.9 + 5.7 * depth) * h / 420
				const drift = (0.03 + depth * 0.12) * gust + 0.013 * Math.sin(time + phase)
				const left = mod(x - drift * h / w) * w
				const top = mod(y + time * (0.07 + 0.42 * depth) + drift * 0.04) * (h + 30) - 15
				ctx.globalAlpha = (0.9 - 0.4 * depth) * (0.92 + 0.08 * Math.sin(phase + time * 2))
				ctx.drawImage(spot, left - r, top - r, 2 * r, 2.3 * r)
			}
		}
		else {
			// 在漓江封面原图的坐标系里移动山雾和水面反光，跟随 object-position 裁切。
			const scale = Math.max(w / 1962, h / 801)
			ctx.translate((w - scale * 1962) * 0.75, (h - scale * 801) * 0.52)
			ctx.scale(scale, scale)
			for (const { x, y, depth, phase } of particles) {
				if (y < 0.16) {
					ctx.globalAlpha = 0.045 + 0.02 * Math.sin(time + phase)
					ctx.drawImage(spot, 735 + 800 * x + time * 10, 335 - x * 165 + y * 330, 210 + depth * 140, 92)
					continue
				}
				const left = 660 + x * 1330 - time * 5
				const top = 482 + y * 314
				if (left > 1230 && left < 1700 && top < 585)
					continue
				const wave = Math.sin(phase + time * (1.6 + depth))
				ctx.globalAlpha = Math.max(0, wave) ** 3 * 0.5
				ctx.drawImage(spot, left, top + wave * 2, 9 + 36 * depth, 2.4)
			}
		}
		ctx.restore()
	}
}
