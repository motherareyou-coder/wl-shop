(() => {
	function sample(id){
		const t=D.trips.find(t=>t.id===id)
		return `<article class="sample"><div class="iw-photo"><img src="${t.photo}" alt=""></div><div><p class="iw-label">${t.days} days · ${t.tag}</p><h3 class="iw-title">${t.title}</h3><p>${t.desc}</p><a class="iw-link" href="#trip/${id}">View itinerary ${D.icon("arrow")}</a></div></article>`
	}
	D.register(["home"],()=>{
		D.title("Private travel in China")
		D.view.innerHTML=`<div class="d-home"><svg class="symbols" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
		<symbol id="down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></symbol>
		<symbol id="globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.8" /><ellipse cx="12" cy="12" rx="4.7" ry="9.8" /><path d="M2.4 9h19.2m-19.2 6h19.2" /></symbol>
		<symbol id="person" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.2" /><path d="M3.8 21v-1a7 7 0 0 1 7-6h2.4a7 7 0 0 1 7 6v1" /></symbol>
		<symbol id="right" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7" /></symbol>
		<symbol id="out" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14" /></symbol>
		<symbol id="pin" viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.8" /></symbol>
		<symbol id="family" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4" /><circle cx="18" cy="10" r="3" /><path d="M2 21v-1a7 7 0 0 1 14 0v1M16 15q6-1 6 6" /></symbol>
		<symbol id="map" viewBox="0 0 24 24"><path d="m2 5 6-2.5 8 3L22 3v16l-6 2.5-8-3L2 21Zm6-2.5v16m8-13v16" /></symbol>
		<symbol id="chat" viewBox="0 0 24 24"><path d="M8 19 3 22l1-6a9 9 0 1 1 4 3Z" /><path d="M8 11h.1m4 0h.1m4 0h.1" stroke-width="2.4" /></symbol>
		<symbol id="shield" viewBox="0 0 24 24"><path d="M12 2q5 3 9 3v6q0 7-9 11-9-4-9-11V5q4 0 9-3Z" /><path d="m8 12 3 3 5-6" /></symbol>
		<symbol id="play" viewBox="0 0 24 24"><path d="m7 5 12 7-12 7z" fill="currentColor" /></symbol>
		<symbol id="heart" viewBox="0 0 24 24"><path d="M12 21 4 13C-2 6 6-1 12 6 18-1 26 6 20 13Z"/></symbol>
		<symbol id="dial" viewBox="0 0 64 58"><circle cx="33" cy="30" r="19" /><circle cx="33" cy="30" r="23" /><path d="m24 40 6-13 13-7-7 13Zm7-13 5 6M33 11v4m0 30v4M14 30h4m30 0h4M3 15h5m-2-3v6m49 28h5m-2-3v6" /></symbol>
		<symbol id="license" viewBox="0 0 64 58"><path d="M34 49H12V7h33v18M19 16h19M19 23h14M19 30h7M19 41l4-4 2 3 4-3"/><circle cx="44" cy="36" r="10"/><path d="m40 36 3 3 5-6M38 44l-3 10 8-4 7 4 1-10"/></symbol>
		<symbol id="review" viewBox="0 0 64 58"><path d="M31 4q-9 6-21 7v13q0 17 21 29l4-3m17-21q.5-1 .5-5V11q-12-1-21.5-7Z"/><circle cx="30" cy="22" r="6.4"/><path d="M19 37a12 11 0 0 1 16-6"/><circle cx="47" cy="41" r="10.5"/><path d="m42.5 41 3.5 3.5 6-7"/></symbol>
		<symbol id="pause" viewBox="0 0 24 24"><path d="M9 5v14m6-14v14" stroke-width="3" /></symbol>
	</svg>
	<section aria-label="Private travel in China" class="opening">
			<div class="cover">
				<div class="landscapes" aria-hidden="true">
					<div class="scene wall is-current">
						<video muted playsinline preload="none" poster="../home-pc/media/great-wall.jpg" src="../home-pc/media/great-wall.mp4" width="1232" height="830"></video>
					</div>
					<div class="scene palace">
						<img src="../home-pc/media/palace-winter.jpg" width="1920" height="2560" alt="">
						<canvas></canvas>
					</div>
					<div class="scene river">
						<img src="../../../../assets/images/iswink/jade-mist.webp" width="1962" height="801" alt="">
						<canvas></canvas>
					</div>
				</div>
				<div class="cover-copy">
					<p class="iw-label">
						<svg class="sunrise" viewBox="0 0 42 22" aria-hidden="true"><path d="M2 19h38M8 16a13 13 0 0 1 26 0M13 16l7-8 5 6 3-3 5 5M3 16h3M36 16h3"/></svg>
						Tailor-made travel
					</p>
					<h1 class="iw-display">Explore China<br><em>your way.</em></h1>
					<p class="iw-lead">Plan a private trip around your interests, with a local host on the days you choose.</p>
					<div class="actions">
						<a class="iw-action" href="#custom">Plan my trip <svg aria-hidden="true"><use href="#right"/></svg></a>
						<a class="iw-link" href="#hosts"><svg aria-hidden="true"><use href="#family"/></svg> Find a local host <svg aria-hidden="true"><use href="#out"/></svg></a>
					</div>
				</div>
				<div class="film-controls" role="group" aria-label="Destination film" hidden>
					<div class="location"><svg aria-hidden="true"><use href="#pin"/></svg> <span>Great Wall · Beijing</span></div>
					<div class="chapters">
						<button type="button" aria-label="Great Wall · Beijing" title="Great Wall · Beijing" aria-pressed="true"></button>
						<button type="button" aria-label="Forbidden City · Beijing" title="Forbidden City · Beijing" aria-pressed="false"></button>
						<button type="button" aria-label="Li River · Guilin" title="Li River · Guilin" aria-pressed="false"></button>
					</div>
					<button class="playback" type="button" aria-label="Play scenery" title="Play scenery">
						<svg aria-hidden="true"><use href="#play"/></svg> <svg aria-hidden="true"><use href="#pause"/></svg>
					</button>
				</div>
			</div>
			<ul class="trust iw-container">
				<li><svg aria-hidden="true"><use href="#dial"/></svg><div><h2>Personalised itineraries</h2><p>Planned around your dates and budget.</p></div></li>
				<li><svg aria-hidden="true"><use href="#license"/></svg><div><h2>Licensed travel agencies</h2><p>You pay your travel agency directly.</p></div></li>
				<li><svg aria-hidden="true"><use href="#review"/></svg><div><h2>Verified local hosts</h2><p>iswink checks every host’s identity.</p></div></li>
			</ul>
		</section>

		<section class="places iw-container">
			<header class="section-title">
				<h2 class="iw-heading">Where will you <span class="iw-heading__accent">go first?</span></h2>
				<a class="iw-link" href="#destinations">All destinations <svg aria-hidden="true"><use href="#right"/></svg></a>
			</header>
			<div class="iw-grid-cards">
				<a class="place iw-photo" href="#city/beijing">
					<img src="../../homepage-concepts/media/beijing-temple-of-heaven.webp" alt="The Hall of Prayer for Good Harvests in Beijing">
					<div><h3 class="iw-title">Beijing</h3><p>Palaces & hutongs</p></div>
					<svg aria-hidden="true"><use href="#out"/></svg>
				</a>
				<a class="place iw-photo" href="#city/dali">
					<img src="../../homepage-concepts/media/yunnan-indigo-tie-dye.webp" alt="Indigo textiles hung out to dry">
					<div><h3 class="iw-title">Dali</h3><p>Village walks & crafts</p></div>
					<svg aria-hidden="true"><use href="#out"/></svg>
				</a>
				<a class="place iw-photo" href="#city/chengdu">
					<img src="../../homepage-concepts/media/chengdu-panda-cubs.webp" alt="Two giant panda cubs resting on a log">
					<div><h3 class="iw-title">Chengdu</h3><p>Pandas & teahouses</p></div>
					<svg aria-hidden="true"><use href="#out"/></svg>
				</a>
				<a class="place iw-photo" href="#city/shanghai">
					<img src="../../homepage-concepts/media/shanghai-lujiazui-skyline-dusk.webp" alt="Shanghai across the Huangpu River at dusk">
					<div><h3 class="iw-title">Shanghai</h3><p>City walks & skylines</p></div>
					<svg aria-hidden="true"><use href="#out"/></svg>
				</a>
			</div>
		</section>

		<section class="journeys iw-container">
			<header class="section-title">
				<div>
					<h2 class="iw-heading">Trip ideas <span class="iw-heading__accent">you can customise</span></h2>
					<p>Start with a route you like. Change the dates, the stops or how much you do each day.</p>
				</div>
				<a class="iw-link" href="#trips">All trip ideas <svg aria-hidden="true"><use href="#right"/></svg></a>
			</header>
			<div class="journey-layout">
				<article class="feature">
					<figure class="iw-photo">
						<img src="../../../../assets/images/iswink/chengdu-tea.webp" width="1536" height="1024" alt="Sharing tea in the shade of a Chengdu park">
						<figcaption class="location"><svg aria-hidden="true"><use href="#pin"/></svg> People’s Park · Chengdu</figcaption>
					</figure>
					<div class="feature-copy">
						<p class="iw-label">Trip story · Family · 5 days</p>
						<h3 class="iw-title">Chengdu to Chongqing with kids</h3>
						<p>The children wanted to see pandas. Their grandparents wanted a slower day. The planner moved the panda visit to opening time, leaving the afternoon free for tea with Mei in People’s Park.</p>
						<div class="story-end">
							<a class="iw-link" href="#story/family">Read the trip story <svg aria-hidden="true"><use href="#right"/></svg></a>
							<a class="byline" href="#host/mei"><span class="portrait mei"></span>Meet Mei, their host <svg aria-hidden="true"><use href="#out"/></svg></a>
						</div>
					</div>
				</article>
				<div class="samples">
					${sample("imperial")}
					${sample("indigo")}
					${sample("lanes")}
					<div class="ask-planner">
						<p>Want to tailor a route to your plans?</p>
						<a href="#custom" class="iw-action">Ask a planner <svg aria-hidden="true"><use href="#right"/></svg></a>
					</div>
				</div>
			</div>
		</section>

		<section class="stories">
			<div class="iw-container">
				<header class="section-title">
					<div>
						<h2 class="iw-heading">China through <span class="iw-heading__accent">local eyes</span></h2>
						<p>Our hosts share the walks, flavours and everyday moments they love.</p>
					</div>
					<a class="iw-link" href="#stories">More local stories <svg aria-hidden="true"><use href="#right"/></svg></a>
				</header>
				<div class="story-grid">
					<article class="post">
						<div class="iw-photo"><img src="../../homepage-concepts/media/beijing-hutong-red-lanterns.webp" alt="A narrow residential lane with red lanterns in Beijing"></div>
						<h3 class="iw-title"><a href="#post/jian">The long way to breakfast</a></h3>
						<p>I follow the smell of sesame flatbread down this lane. By the time I get back, the neighbours have set up their chessboard.</p>
						<div class="story-end">
							<a href="#host/jian" class="byline">
								<span class="portrait jian"></span>
								<span>Jian<small>Beijing host</small></span>
							</a>
							<a aria-label="View reactions and comments" href="#post/jian" class="reactions"><svg aria-hidden="true"><use href="#heart"/></svg> <svg aria-hidden="true"><use href="#chat"/></svg></a>
						</div>
					</article>
					<article class="post">
						<div class="iw-photo"><img src="../../homepage-concepts/media/yunnan-indigo-tie-dye.webp" alt="Indigo and white cloths hanging in a dye workshop in Yunnan"></div>
						<h3 class="iw-title"><a href="#post/lin">How I made these little stars</a></h3>
						<p>I folded these cloths the same way, but I tied one a little tighter. The white stars are where the dye couldn’t get in.</p>
						<div class="story-end">
							<a href="#host/lin" class="byline">
								<span class="portrait lin"></span>
								<span>Lin<small>Dali host</small></span>
							</a>
							<a aria-label="View reactions and comments" href="#post/lin" class="reactions"><svg aria-hidden="true"><use href="#heart"/></svg> <svg aria-hidden="true"><use href="#chat"/></svg></a>
						</div>
					</article>
					<article class="post">
						<div class="iw-photo"><img src="../../homepage-concepts/media/shanghai-wukang-road-lane-house.webp" alt="A cyclist beneath the trees on a corner in Shanghai"></div>
						<h3 class="iw-title"><a href="#post/chen">An hour on Wukang Road</a></h3>
						<p>I had an hour to spare today, so I walked down Wukang Road. Halfway along, I found a tiny coffee window behind a plane tree.</p>
						<div class="story-end">
							<a href="#host/chen" class="byline">
								<span class="portrait chen"></span>
								<span>Chen<small>Shanghai host</small></span>
							</a>
							<a aria-label="View reactions and comments" href="#post/chen" class="reactions"><svg aria-hidden="true"><use href="#heart"/></svg> <svg aria-hidden="true"><use href="#chat"/></svg></a>
						</div>
					</article>
				</div>
			</div>
		</section>

		<section class="hosts iw-container">
			<header class="section-title">
				<div>
					<h2 class="iw-heading">Choose <span class="iw-heading__accent">your local host</span></h2>
					<p>Spend a few hours or a full day together. Choose a host even if you’ve already booked your trip.</p>
				</div>
				<a class="iw-link" href="#hosts">Find hosts by city or language <svg aria-hidden="true"><use href="#right"/></svg></a>
			</header>
			<div class="iw-grid-cards">
				<article class="host">
					<div class="portrait mei" role="img" aria-label="Mei, sample host in Chengdu"></div>
					<div class="host-name">
						<h3 class="iw-title">Mei <svg aria-hidden="true"><use href="#shield"/></svg></h3>
						<span><svg aria-hidden="true"><use href="#pin"/></svg> Chengdu</span>
					</div>
					<p>Family days & teahouses</p>
					<p class="languages">English, Mandarin</p>
					<a class="iw-link" href="#host/mei">View profile <svg aria-hidden="true"><use href="#right"/></svg></a>
				</article>
				<article class="host">
					<div class="portrait jian" role="img" aria-label="Jian, sample host in Beijing"></div>
					<div class="host-name">
						<h3 class="iw-title">Jian <svg aria-hidden="true"><use href="#shield"/></svg></h3>
						<span><svg aria-hidden="true"><use href="#pin"/></svg> Beijing</span>
					</div>
					<p>History & photography</p>
					<p class="languages">English, Mandarin</p>
					<a class="iw-link" href="#host/jian">View profile <svg aria-hidden="true"><use href="#right"/></svg></a>
				</article>
				<article class="host">
					<div class="portrait lin" role="img" aria-label="Lin, sample host in Dali"></div>
					<div class="host-name">
						<h3 class="iw-title">Lin <svg aria-hidden="true"><use href="#shield"/></svg></h3>
						<span><svg aria-hidden="true"><use href="#pin"/></svg> Dali</span>
					</div>
					<p>Village walks & crafts</p>
					<p class="languages">English, French, Mandarin</p>
					<a class="iw-link" href="#host/lin">View profile <svg aria-hidden="true"><use href="#right"/></svg></a>
				</article>
				<article class="host">
					<div class="portrait chen" role="img" aria-label="Chen, sample host in Shanghai"></div>
					<div class="host-name">
						<h3 class="iw-title">Chen <svg aria-hidden="true"><use href="#shield"/></svg></h3>
						<span><svg aria-hidden="true"><use href="#pin"/></svg> Shanghai</span>
					</div>
					<p>Business visits & city walks</p>
					<p class="languages">English, Japanese, Mandarin</p>
					<a class="iw-link" href="#host/chen">View profile <svg aria-hidden="true"><use href="#right"/></svg></a>
				</article>
			</div>
			<div class="host-help">
				<p><svg aria-hidden="true"><use href="#chat"/></svg> Need help choosing? <a class="iw-link" href="#enquiry">Ask us to suggest a host <svg aria-hidden="true"><use href="#right"/></svg></a></p>
				<a class="iw-link" href="#join">Become a host <svg aria-hidden="true"><use href="#out"/></svg></a>
			</div>
		</section>

		<section class="plan" id="plan">
			<div class="iw-container iw-grid">
				<div class="intro">
					<p class="iw-label">Private trip planning</p>
					<h2 class="iw-heading">Let’s plan <span class="iw-heading__accent">your trip</span></h2>
					<p class="iw-lead">A destination, a date or just something you’d love to do in China is enough to get started.</p>
					<ol class="steps">
						<li><span>01</span><div><h3>Tell us what matters to you</h3><p>Share a trip idea, your budget or the name of a local host you’d like to meet.</p></div></li>
						<li><span>02</span><div><h3>Review a private itinerary</h3><p>Your planner will email you a proposal. Adjust the route together and add a host if you like.</p></div></li>
						<li><span>03</span><div><h3>Confirm the details</h3><p>Review the price and travel contract with your agency. iswink handles any host arrangements.</p></div></li>
					</ol>
				</div>
				${D.quickForm()}
			</div>
		</section>

		<section class="help iw-container">
			<div class="iw-grid">
				<div class="responsibility">
					<h2 class="iw-heading">Who looks after <span class="iw-heading__accent">your trip?</span></h2>
					<article>
						<svg aria-hidden="true"><use href="#map"/></svg>
						<div>
							<h3>Your travel agency</h3>
							<p>A licensed agency arranges your trip and insurance. You review the costs, sign the contract and pay the agency directly.</p>
						</div>
					</article>
					<article>
						<svg aria-hidden="true"><use href="#shield"/></svg>
						<div>
							<h3>iswink and your host</h3>
							<p>We check each host’s identity, review their application and manage the service. Contact us directly if you need help with your host.</p>
						</div>
					</article>
				</div>
				<div class="faq">
					<h2 class="iw-heading">Common <span class="iw-heading__accent">questions</span></h2>
					<details open>
						<summary>Can I request a host if I’ve already booked my trip? <svg aria-hidden="true"><use href="#down"/></svg></summary>
						<p>Yes. Choose a host by city, language or interests and send us your dates. We’ll check their availability and confirm the details with you.</p>
					</details>
					<details>
						<summary>Can I add a host after I receive my itinerary? <svg aria-hidden="true"><use href="#down"/></svg></summary>
						<p>Yes. Tell your planner which days you have in mind. You can name a host you like or ask iswink for a recommendation.</p>
					</details>
					<details>
						<summary>How much does a private trip cost? <svg aria-hidden="true"><use href="#down"/></svg></summary>
						<p>Your dates, group size, hotels and transport all affect the price. Tell us your budget so your travel agency can prepare an itemised quote.</p>
					</details>
					<details>
						<summary>What if I need to change my plans? <svg aria-hidden="true"><use href="#down"/></svg></summary>
						<p>Contact your travel agency about changes to your itinerary. For changes to a host request, contact iswink. Check the relevant terms for any fees.</p>
					</details>
					<details>
						<summary>What if I have a complaint about my agency? <svg aria-hidden="true"><use href="#down"/></svg></summary>
						<p>Send your booking details and a description of the issue to iswink. We’ll review the complaint and provide compensation if it qualifies under our terms.</p>
					</details>
				</div>
			</div>
		</section></div>`
		D.bindQuick()
		scenery()
	})
	function scenery(){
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

	const ro=new ResizeObserver(() => {
		const dpr = Math.min(window.devicePixelRatio, 1.75)
		for (const ctx of layers) {
			if (!ctx) continue
			ctx.canvas.width = Math.round(cover.clientWidth * dpr)
			ctx.canvas.height = Math.round(cover.clientHeight * dpr)
		}
		render()
	})
	ro.observe(cover)
	const io=new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting
		sync()
	})
	io.observe(cover)
	document.addEventListener('visibilitychange', sync, {signal:D.signal})
	reduced.addEventListener('change', () => {
		if (reduced.matches) {
			paused = true
			finishTransition()
			sync()
		}
	}, {signal:D.signal})
	toggle.addEventListener('click', () => {
		paused = !paused
		if (paused) finishTransition()
		sync()
	})
	chapters.forEach((button, i) => button.addEventListener('click', () => change(i)))
	controls.hidden = false
	sync()

	D.cleanup=()=>{ ro.disconnect(); io.disconnect(); movie.pause(); cancelAnimationFrame(frame) }
	}
})()
