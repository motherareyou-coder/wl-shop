// 动效只在 PC 样稿中运行。所有时间以秒为单位。
(() => {
	'use strict'
	const cover = document.querySelector('.cover')
	const scenes = [...cover.querySelectorAll('.scene')]
	const movie = cover.querySelector('video')
	const controls = cover.querySelector('.film-controls')
	const toggle = controls.querySelector('.playback')
	const chapters = [...controls.querySelectorAll('.chapters button')]
	const label = controls.querySelector('.location span')
	const reduced = matchMedia('(prefers-reduced-motion: reduce)')
	const duration = 8.5
	const dissolve = 1.05
	const wrap = x => x - Math.floor(x)
	const tau = 2 * Math.PI

	// 固定粒子分布。暂停、恢复和改窗口宽度时，雪花沿用原来的轨迹。
	let seed = 3471
	function random() {
		seed = seed * 16807 % 2147483647
		return seed / 2147483647
	}

	// 预制不同焦距的光斑，避免每帧在主画布上做模糊。
	function softSpot(core) {
		const sprite = document.createElement('canvas')
		sprite.width = sprite.height = 48
		const ctx = sprite.getContext('2d')
		const shade = ctx.createRadialGradient(24, 24, 0, 24, 24, 24)
		shade.addColorStop(0, 'white')
		shade.addColorStop(core, 'rgba(255,255,255,.85)')
		shade.addColorStop((1 + core) / 2, 'rgba(255,255,255,.3)')
		shade.addColorStop(1, 'rgba(255,255,255,0)')
		ctx.fillStyle = shade
		ctx.fillRect(0, 0, 48, 48)
		return sprite
	}

	const sharp = softSpot(.48)
	const diffuse = softSpot(.04)
	const snow = Array.from({ length: 960 }, () => {
		const depth = .88 + 13 * Math.pow(random(), .72)
		const focus = 1 / depth
		return {
			x: random(), y: random(), phase: random() * tau,
			fall: (.43 + random() * .48) * focus,
			drift: (.09 + random() * .12) * focus,
			radius: .65 + (4.75 + random() * 6.3) * focus,
			alpha: (.40 + random() * .50) * (depth < 2.4 ? .64 : 1),
			spot: depth < 3 ? diffuse : sharp
		}
	})
	function drawSnow(ctx, t, w, h) {
		const gust = .44 * Math.sin(t * 1.04) + .28 * Math.sin(t * 1.8)
		for (const flake of snow) {
			const { phase, drift, fall, radius } = flake
			const sway = .16 * Math.sin(1.68 * t + phase)
			const x = w * (.24 + .79 * wrap(flake.x - drift * (t + gust + sway) * h / (.79 * w)))
			const y = (h + 40) * wrap(flake.y + t * fall + .008 * Math.sin(phase + t * 1.3)) - 20
			const r = radius * h / 480
			ctx.globalAlpha = flake.alpha * (.86 + .14 * Math.sin(phase + t * 2))
			ctx.drawImage(flake.spot, x - r, y - r, 2 * r, 2.18 * r)
		}
	}

	// 以漓江原图的坐标绘制沿岸的薄雾、波峰反光和远处的白鹭。
	const ripples = Array.from({ length: 860 }, () => ({
		x: 650 + random() * 1350, y: 525 + random() * 265,
		phase: random() * tau, speed: 1.1 + random() * 1.4, size: 6 + random() * 29
	}))
	const vapour = Array.from({ length: 80 }, () => ({
		x: 820 + random() * 734, y: 310 + random() * 66,
		size: 76 + random() * 224, phase: tau * random()
	}))

	function drawEgret(ctx, t, x, y, scale, phase) {
		// 三次扇翅后短暂滑翔，翼尖稍滞后于肩部。
		const beat = (t + phase) * 1.15 * tau
		const lift = Math.min(1, Math.max(0, 1.2 + 1.45 * Math.sin(beat / 4)))
		const wrist = 1.4 + 7.5 * lift * Math.sin(beat)
		const tip = 2.2 + 16 * lift * Math.sin(beat - .52)
		ctx.save()
		ctx.translate(x - t * (104 + 4 * scale), y + 13 * Math.sin(t * .8 + phase) + t * 2 - wrist * .17)
		ctx.scale(scale, scale)
		ctx.fillStyle = '#bdceca'
		ctx.beginPath()
		ctx.moveTo(-2, 0)
		ctx.lineTo(-6, -wrist)
		ctx.lineTo(-4, -tip)
		ctx.lineTo(1, -wrist)
		ctx.lineTo(4, 0)
		ctx.fill()
		ctx.fillStyle = '#edf1e8'
		ctx.beginPath()
		ctx.moveTo(-14, -1.5)
		ctx.quadraticCurveTo(-8, -5, -6, -1)
		ctx.quadraticCurveTo(0, -3, 8, 0)
		ctx.quadraticCurveTo(4, 3, -6, 1)
		ctx.lineTo(-10, -1)
		ctx.fill()
		ctx.fillStyle = '#fffcf0'
		ctx.beginPath()
		ctx.moveTo(-3, 0)
		ctx.quadraticCurveTo(-2, -wrist, 5, -tip)
		ctx.quadraticCurveTo(12, -wrist, 3, 1)
		ctx.fill()
		ctx.restore()
	}

	function drawRiver(ctx, t, w, h) {
		const scale = Math.max(w / 1962, h / 801)
		ctx.translate((w - 1962 * scale) * .75, (h - 801 * scale) * .52)
		ctx.scale(scale, scale)
		for (const v of vapour) {
			ctx.globalAlpha = .033 + .022 * Math.sin(v.phase + .74 * t)
			const y = v.y - (v.x - 1100) * .28 + 4 * Math.sin(v.phase + t)
			ctx.drawImage(diffuse, v.x - 100 + t * 11, y - 42, v.size, v.size * .35)
		}
		for (const r of ripples) {
			const x = r.x - t * 7 + 9 * Math.sin(t * r.speed + r.phase)
			if (x > 1230 && x < 1700 && r.y < 581) continue
			const wave = Math.sin(.23 * r.y + .036 * x + 2 * t) + Math.sin(r.phase + r.speed * t)
			const glint = Math.max(0, wave / 2)
			ctx.globalAlpha = .64 * glint ** 4
			ctx.drawImage(diffuse, x, r.y + wave, r.size * (glint + .35), 1.5 + (r.y - 525) / 160)
		}
		ctx.globalAlpha = .92
		drawEgret(ctx, t, 1714, 372, 1.04, 0)
		drawEgret(ctx, t, 1810, 341, .82, 1.3)
		drawEgret(ctx, t, 1868, 364, .77, 2.4)
	}

	const layers = scenes.map(scene => scene.querySelector('canvas')?.getContext('2d'))
	let current = 0
	let previous = -1
	let elapsed = 0
	let previousTime = 0
	let paused = reduced.matches
	let visible = cover.getBoundingClientRect().bottom > 0 && cover.getBoundingClientRect().top < innerHeight
	let frame = 0
	let last = 0

	function paint(index, t) {
		const ctx = layers[index]
		if (!ctx) return
		const { width, height } = ctx.canvas
		ctx.clearRect(0, 0, width, height)
		ctx.save()
		if (index === 1) drawSnow(ctx, t, width, height)
		else drawRiver(ctx, t, width, height)
		ctx.restore()
	}

	function finishTransition() {
		if (previous < 0) return
		scenes[previous].classList.remove('is-previous')
		if (previous === 0) movie.pause()
		scenes[current].style.opacity = ''
		previous = -1
	}

	function render() {
		if (previous >= 0) {
			if (elapsed >= dissolve) finishTransition()
			else {
				const f = elapsed / dissolve
				scenes[current].style.opacity = String(f * f * (3 - 2 * f))
				paint(previous, previousTime + elapsed)
			}
		}
		paint(current, elapsed)
		controls.style.setProperty('--progress', paused && elapsed === 0 ? '1' : String(.08 + .92 * elapsed / duration))
	}

	function tick(now) {
		elapsed += Math.min(.12, Math.max(0, (now - last) / 1000))
		last = now
		if (elapsed >= duration) change((current + 1) % scenes.length)
		else render()
		frame = requestAnimationFrame(tick)
	}

	function playWall() {
		// 自动播放受限或视频解码失败时，保留与首帧一致的海报。
		if (!movie.error) movie.play().catch(() => {})
	}

	function change(next) {
		if (current === next) return
		finishTransition()
		previous = current
		previousTime = elapsed
		current = next
		elapsed = 0
		scenes[previous].classList.replace('is-current', 'is-previous')
		scenes[current].classList.add('is-current')
		if (current === 0) {
			if (movie.readyState) movie.currentTime = 0
			if (frame) playWall()
		}
		if (paused || reduced.matches) finishTransition()
		chapters.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)))
		label.textContent = chapters[current].title
		render()
	}

	function sync() {
		const running = visible && !document.hidden && !paused
		toggle.classList.toggle('is-playing', !paused)
		toggle.title = paused ? 'Play scenery' : 'Pause scenery'
		toggle.setAttribute('aria-label', toggle.title)
		if (running && !frame) {
			if (current === 0 || previous === 0) playWall()
			last = performance.now()
			frame = requestAnimationFrame(tick)
		} else if (!running && frame) {
			movie.pause()
			cancelAnimationFrame(frame)
			frame = 0
		}
		render()
	}

	new ResizeObserver(() => {
		const dpr = Math.min(window.devicePixelRatio, 1.75)
		for (const ctx of layers) {
			if (!ctx) continue
			ctx.canvas.width = Math.round(cover.clientWidth * dpr)
			ctx.canvas.height = Math.round(cover.clientHeight * dpr)
		}
		render()
	}).observe(cover)
	new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting
		sync()
	}).observe(cover)
	document.addEventListener('visibilitychange', sync)
	reduced.addEventListener('change', () => {
		if (reduced.matches) {
			paused = true
			finishTransition()
			sync()
		}
	})
	toggle.addEventListener('click', () => {
		paused = !paused
		if (paused) finishTransition()
		sync()
	})
	chapters.forEach((button, i) => button.addEventListener('click', () => change(i)))
	controls.hidden = false
	sync()
})()
