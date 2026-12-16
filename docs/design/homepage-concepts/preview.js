// Local homepage design study. No API calls, account access or form submissions.
const samples = [
	{"id":"rail","title":"Beijing to Shanghai by rail","time":"6 days","photo":"beijing-great-wall-mountains","alt":"Great Wall winding over wooded hills","cities":"Beijing · Shanghai","style":"First visits","summary":"Spend three nights in Beijing and two in Shanghai, with a high-speed train between the two.","highlights":["Walk the hutongs and explore the Forbidden City.","Spend a morning on the Great Wall at Mutianyu.","Ride south, then see the Bund and the plane trees of Wukang Road."]},
	{"id":"river","title":"Guilin & Yangshuo","time":"4 days","photo":"guilin-li-river-bend","alt":"A bend in the Li River between karst peaks","cities":"Guilin · Yangshuo","style":"Nature","summary":"Follow the Li River into a landscape of limestone peaks and rice fields.","highlights":["Walk the lakeside in Guilin.","Take a river trip towards Yangshuo.","Cycle along the Yulong River or try a local cooking class."]},
	{"id":"family","title":"Chengdu & Chongqing","time":"5 days","photo":"chengdu-panda-cubs","alt":"Two young pandas in Chengdu","cities":"Chengdu · Chongqing","style":"Family","summary":"A slower route with early panda visits, time for tea and a train to the river city.","highlights":["Start in Chengdu with noodles and an afternoon in the park.","Visit the panda base and take a train to Chongqing.","Watch the monorail at Liziba and see the riverside lights."]},
	{"id":"garden","title":"Gardens & water towns","time":"6 days","photo":"jiangnan-wuzhen-canal-night","alt":"Lamplit houses beside the canal in Wuzhen","cities":"Suzhou · Wuzhen · Hangzhou","style":"Culture","summary":"A leisurely trip through Jiangnan with a night beside a quiet canal.","highlights":["Wander through a classical garden in Suzhou.","Follow the canal in Wuzhen after the lamps come on.","Visit a tea village and walk by West Lake in Hangzhou."]},
	{"id":"yunnan","title":"Slow days in Yunnan","time":"8 days","photo":"yunnan-lijiang-old-town","alt":"Lijiang rooftops below a mountain","cities":"Dali · Shaxi · Lijiang","style":"Culture","summary":"Spend a week exploring Yunnan’s markets, villages and workshops at an easy pace.","highlights":["Choose a lakeside walk in Dali.","Visit an indigo studio and stay in Shaxi.","See Baisha and the old lanes of Lijiang."]},
	{"id":"silk","title":"Along the Silk Road","time":"12 days","photo":"silk-road-crescent-lake-dunhuang","alt":"Crescent Lake between desert dunes","cities":"Xi’an · Zhangye · Dunhuang","style":"History","summary":"Travel from the old capital through the Hexi Corridor towards the dunes.","highlights":["Start with the Terracotta Army near Xi’an.","Travel via Lanzhou to Zhangye’s striped hills.","Continue to Jiayuguan and the caves near Dunhuang."]},
	{"id":"beijing","title":"Beijing for the first time","time":"5 days","photo":"beijing-forbidden-city","alt":"The Palace Museum in Beijing","cities":"Beijing · Mutianyu","style":"History","summary":"Make one hotel your base and give the palace and Great Wall a day each.","highlights":["Walk from the Drum Tower to the lakes.","Explore the palace courtyards and visit Mutianyu.","Reach the lake at the Summer Palace and the Temple of Heaven."]},
	{"id":"peaks","title":"Zhangjiajie & Fenghuang","time":"4 days","photo":"zhangjiajie-sandstone-pillars","alt":"Stone pillars in the mist at Zhangjiajie","cities":"Zhangjiajie · Fenghuang","style":"Nature","summary":"Two days of mountain viewpoints, then an evening in the old riverside town.","highlights":["Walk the lower forest paths.","Take in the sandstone pillars from a high viewpoint.","Stay overnight in Fenghuang for a morning on the river."]},
	{"id":"shanghai","title":"Shanghai beyond the Bund","time":"3 days","photo":"shanghai-wukang-road-lane-house","alt":"A cyclist passing elegant brick buildings in Shanghai","cities":"Shanghai · Zhujiajiao","style":"City break","summary":"Trace the plane-tree avenues of Shanghai and take a day out on the canals.","highlights":["Explore Wukang Road.","Visit the canals of Zhujiajiao.","See Yu Garden and catch the evening lights on the river."]},
	{"id":"teaday","title":"Tea in People’s Park","time":"Half day","photo":"chengdu-park-teahouse","alt":"Bamboo chairs and a teahouse in Chengdu","cities":"Chengdu","style":"Local host","summary":"Make a slow morning of breakfast and tea with a host who knows the neighbourhood.","highlights":["Meet near People’s Park.","Try a bowl of noodles and talk through the menu.","Pick a bamboo chair and linger over a pot of tea."]},
	{"id":"lanes","title":"A walk through the hutongs","time":"Half day","photo":"beijing-hutong-red-lanterns","alt":"Red lanterns in a quiet Beijing alley","cities":"Beijing","style":"Local host","summary":"Follow small lanes from the Drum Tower to the water with a local host.","highlights":["Start with a breakfast stop near the Drum Tower.","Walk the lanes at your own pace.","Sit down for tea by Shichahai."]},
	{"id":"bikes","title":"Under the plane trees","time":"Half day","photo":"shanghai-wukang-road-lane-house","alt":"A yellow bicycle on Wukang Road","cities":"Shanghai","style":"Local host","summary":"Explore the neighbourhood around Wukang Road with a local host.","highlights":["Meet outside a neighbourhood bakery.","Visit small design studios and cafés.","Order dumplings together for lunch."]}
]
const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const getTrip = id => samples.find(trip => trip.id === id)
const arrow = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-6-6 6 6-6 6"/></svg>'
const diagonal = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>'
const saved = new Set()
const menu = one('#nav')
const toggle = one('.hamb')
const panel = one('#detail')
const inside = one('.inside')

function setMenu(open) {
	menu.classList.toggle('is-open', open)
	toggle.setAttribute('aria-expanded', String(open))
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')))
document.addEventListener('click', event => {
	if (!toggle.contains(event.target)) setMenu(false)
})
window.addEventListener('keydown', event => {
	if (event.key === 'Escape' && menu.classList.contains('is-open')) {
		setMenu(false)
		toggle.focus()
	}
})
window.matchMedia('(max-width:920px)').addEventListener('change', () => setMenu(false))

function show(title, kicker, body, photo = '', alt = '') {
	inside.innerHTML = (photo ? '<img src="media/' + photo + '.webp" alt="' + alt + '">' : '')
		+ '<div class="dbody"><div class="kicker">' + kicker + '</div><h2 id="dialog-title">' + title + '</h2>' + body + '</div>'
	if (!panel.open) panel.showModal()
	panel.scrollTop = 0
	one('.dismiss').focus({ preventScroll:true })
}
one('.dismiss').addEventListener('click', () => panel.close())
panel.addEventListener('click', event => {
	if (event.target !== panel) return
	const box = panel.getBoundingClientRect()
	if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) panel.close()
})
const action = (id, name) => '<button class="btn" data-action="' + id + '">' + name + arrow + '</button>'
const row = (attr, label, hint) => '<button class="drow" ' + attr + '><span>' + label + '<small>' + hint + '</small></span>' + diagonal + '</button>'
const tripRow = trip => row('data-trip="' + trip.id + '"',trip.title,trip.time + ' · ' + trip.cities)
const list = trips => '<div style="margin-top:20px">' + trips.map(tripRow).join('') + '</div>'
const services = {
	tour: ['Tailor-made tours','Bring your dates, budget and wish list. Choose where to stay longer, which places to skip and what you would like to arrange yourself.', ['rail','river','garden']],
	host: ['A day with a local','Ask a local host to join you for a walk, help with menus or navigate the city together. If you need a licensed tour guide or specialist interpreter, mention that when planning.', ['teaday','lanes','bikes']],
	full: ['Fully hosted trips','Start with a custom itinerary and add local hosts along the way. Decide where you would like company and which afternoons to keep private.', ['family','silk','yunnan']]
}
function openAction(key) {
	const chosen = services[key]
	if (chosen) {
		show(chosen[0], 'Ways to travel', '<p>'+chosen[1]+'</p>'+list(chosen[2].map(getTrip)))
	} else if (key === 'plan') {
		show('How can we help?', 'Plan a trip', '<p>Choose a starting point and explore a sample itinerary.</p><div style="margin-top:23px">'
			+row('data-action="tour"', 'Design my itinerary', 'A private route at my pace')
			+row('data-action="host"', 'Find a local host', 'A few hours or a day in one city')
			+row('data-action="full"', 'Arrange both', 'Planning and company along the way')+'</div>')
	} else if (key === 'shop') {
		show('Indigo from Yunnan','Travel shop', '<p>In the villages near Dali, cloth is folded, stitched and tied before it meets the dye. Unwrap it and the folds become white lines on a blue field.</p><p class="dnote">Travel idea · Visit a workshop and choose a scarf directly from the maker.</p>'+list([getTrip('yunnan')]),'yunnan-indigo-tie-dye','Indigo cloth patterns in Yunnan')
	} else if (key === 'train') {
		show('Beijing to Shanghai by train','Travel notes', '<p>Put the rail journey between two overnight stays. A late-morning train leaves time for breakfast in Beijing and a walk on the Bund after you arrive.</p><p class="dnote">Check the station on each ticket. A city can have several departure points. Save the name in Chinese for your driver.</p>'+list([getTrip('rail')]),'china-high-speed-train','China Railway train')
	} else if (key === 'wall') {
		show('Five days in Beijing','Travel notes','<p>Keep the Great Wall and the Forbidden City on separate days. If a ticket time changes, it’s easier to exchange a hutong walk with a lake visit than to reschedule an entire day out of town.</p><p class="dnote">For an early flight home, visit the Temple of Heaven on arrival day and leave the final morning clear.</p>'+list([getTrip('beijing')]),'beijing-temple-of-heaven','Temple of Heaven, Beijing')
	} else if (key === 'all') {
		show('Choose a journey', 'Private tours', list(samples.filter(t => t.style !== 'Local host')))
	} else if (key === 'saved') {
		show('Saved trips', 'My shortlist', saved.size ? list([...saved].map(getTrip))+'<p class="dnote">Saved while this preview is open.</p>' : '<p>Use the heart on a trip to add it to your shortlist.</p>'+action('browse', 'Browse trips'))
	} else if (key === 'browse') {
		panel.close()
		one('#results').scrollIntoView()
	}
}
function openTrip(id) {
	const t = getTrip(id)
	if (!t) return
	const highlights = t.highlights.map((text,n) => '<li><b>0'+(n+1)+'</b>'+text+'</li>').join('')
	const service = t.style === 'Local host' ? 'host' : 'tour'
	show(t.title, 'Sample itinerary · '+t.time,
		'<p>'+t.summary+'</p><ol>'+highlights+'</ol>'+action(service,service==='host' ? 'Explore local hosts' : 'Explore private tours')
		+'<p class="dnote">Design preview · For inspiration only. No reservations are made.</p>', t.photo, t.alt)
}
document.addEventListener('click', event => {
	const btn = event.target.closest('[data-trip], [data-action], [data-like], [data-city]')
	if (!btn) return
	const { trip, action, like, city } = btn.dataset
	if (trip) openTrip(trip)
	if (action) openAction(action)
	if (like) {
		if (saved.has(like)) saved.delete(like)
		else saved.add(like)
		btn.setAttribute('aria-pressed', String(saved.has(like)))
		btn.setAttribute('aria-label', (saved.has(like) ? 'Unsave ' : 'Save ')+getTrip(like).title)
		one('.saved b').hidden = !saved.size
		one('.saved b').textContent = saved.size
	}
	if (city) {
		search.reset()
		search.elements.city.value = city
		search.requestSubmit()
	}
})

// Manual scenic switcher. The copy and page layout stay still.
if (one('.cover-photos')) {
	const slides = [
		['yangshuo-bamboo-raft-sunset','A bamboo raft on the river at sunset in Yangshuo','Yangshuo, Guangxi','river'],
		['zhangjiajie-sandstone-pillars','Forested sandstone peaks above the clouds','Zhangjiajie, Hunan','peaks'],
		['shanghai-lujiazui-skyline-dusk','The lights of Pudong across the Huangpu River','The Bund, Shanghai','shanghai']
	]
	let slide = 0
	const step = direction => {
		slide = (slide + direction + slides.length) % slides.length
		const [photo,alt,place,trip] = slides[slide]
		const cover = one('.cover-photos img')
		cover.src = 'media/'+photo+'.webp'
		cover.alt = alt
		cover.classList.toggle('other', slide !== 0)
		one('.location span').textContent = place
		one('.location').dataset.trip = trip
		one('.counter b').textContent = '0'+(slide+1)
		one('.counter u').style.setProperty('--at', slide*100/slides.length+'%')
	}
	one('.previous').onclick = () => step(-1)
	one('.forward').onclick = () => step(1)
}

// These filters only read the examples above.
const search = one('#search')
if (search) {
	function update(allTrips = false) {
		const { city, length: days, style } = Object.fromEntries(new FormData(search))
		const filters = [city,days,style].filter(Boolean)
		const fullList = filters.length || allTrips
		let count = 0
		all('.result-grid .card').forEach((card,index) => {
			const t = getTrip(card.querySelector('[data-trip]').dataset.trip)
			const n = parseInt(t.time)
			const duration = !n ? 'Half day' : n <= 5 ? '3–5 days' : n <= 8 ? '6–8 days' : '9+ days'
			const matches = (!style || style === t.style) && (!days || days === duration)
				&& (!city || (t.cities+' '+t.title).includes(city))
			card.hidden = !matches || (!fullList && index >= 4)
			if (!card.hidden) count++
		})
		one('.no-matches').hidden = !!count
		one('.selection').textContent = filters.join('  ·  ')
		one('.selection').hidden = !filters.length
		one('.clear').hidden = !fullList
		one('.see').hidden = !!fullList
		one('.results h2').textContent = !fullList ? 'Featured trips' : !filters.length ? 'All trips' : count+' trip'+(count===1?'':'s')+' found'
		one('#results').scrollIntoView()
	}
	search.onsubmit = event => {
		event.preventDefault()
		update(true)
	}
	one('.clear').onclick = () => {
		search.reset()
		update(false)
	}
	one('.see').onclick = () => {
		search.reset()
		update(true)
	}
}
