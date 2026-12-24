// Static travel preview. No accounts, payment credentials or remote calls.
;(() => {
	const key = 'travel-records-v1'
	const e = D.esc
	const icon = D.icon
	const paths = ['travel', 'request', 'proposal', 'add', 'payment', 'order', 'feedback', 'review', 'shared']
	const tabs = { all: 'All trips', requests: 'Requests', proposals: 'Proposals', orders: 'Bookings' }
	const records = D.get(key, [
		{ id: 'p102', type: 'trip', step: 'proposal', trip: 'family', city: 'Chengdu', date: '2027-04-12', people: 4, notes: 'An easy pace for three generations, with a free afternoon after visiting the pandas.' },
		{ id: 'r101', type: 'solo', step: 'request', host: 'jian', slot:'Morning', city: 'Beijing', date: '2027-05-09', people: 2, notes: 'A morning walk through the hutongs near the Drum Tower.' },
		{ id: 'o105', type: 'full', step: 'order', trip: 'indigo', city: 'Dali', date: '2027-03-20', people: 2, host: 'lin', paidTrip: true, paidHost: true },
		{ id: 'p103', type: 'solo', step: 'proposal', city: 'Shanghai', date: '2027-06-03', host: 'chen', people: 3, notes: 'A gentle walking tour of the old lanes and local cafés.' },
		{ id: 'p104', type: 'full', step: 'proposal', trip: 'imperial', city: 'Beijing', date: '2027-08-19', host: 'jian', people: 2 },
	])
	const save = () => D.set(key, records)

	D.submitRequest = data => {
		const id = 'r' + Date.now().toString(36).slice(-6)
		const { type, city, date, end, people, trip, host, language, notes } = data
		records.unshift({id, type, city, date, end, people, trip, host, language, notes, step: 'request'})
		save()
		D.go('request/' + id)
	}

	const city = b => D.cities.find(item => item.id === trip(b)?.city) || D.cities.find(item => b.city?.toLowerCase().includes(item.name.toLowerCase()))
	const trip = b => D.trips.find(t => t.id === b.trip)
	const host = b => D.hosts.find(h => h.id === b.host)
	const match = b => D.hosts.find(h => h.city === city(b)?.id && (!b.language || h.languages.includes(b.language)))
	const solo = b => b.type === 'solo'
	const hasHost = b => b.type !== 'trip'
	const place = b => b.city || city(b)?.name || 'China'
	const keyDate = val => new Date(val + 'T12:00:00Z')
	const plus = (val, days) => !val ? '' : new Date(keyDate(val).getTime() + 86400000 * days).toISOString().slice(0, 10)
	const format = (val, short = false) => !val ? 'Dates flexible' : keyDate(val).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: short ? undefined : 'numeric', timeZone: 'UTC' })
	const length = b => trip(b)?.days || (b.date && b.end ? Math.max(1, 1 + Math.round((keyDate(b.end) - keyDate(b.date)) / 86400000)) : solo(b) ? 1 : 3)
	const range = b => length(b) > 1 && b.date ? format(b.date, true) + ' – ' + format(plus(b.date, length(b) - 1)) : format(b.date)
	const hostDay = b => b.hostDate || plus(b.date, solo(b) || length(b) < 2 ? 0 : 1)
	const count = b => (Number(b.people) || 1) + (Number(b.people || 1) > 1 ? ' travellers' : ' traveller')
	const description = b => solo(b) ? 'Local host' : hasHost(b) ? 'Private trip & local host' : 'Private trip'
	const name = b => e(solo(b) ? place(b) + ' with a local host' : trip(b)?.title || 'A private trip to ' + place(b))
	const photo = b => trip(b)?.photo || city(b)?.photo
	const number = b => 'IW-' + b.id.toUpperCase()
	const money = n => 'CNY ' + n.toLocaleString('en-US')
	const tripPrice = b => money(length(b) * 640 * (Number(b.people) || 1))
	const hostPrice = b => money((solo(b) ? length(b) : 1) * (b.slot === 'Full day' ? 880 : 480))
	const slot = b => b.slot || 'Afternoon'
	const hours = b => ({'Afternoon':'14:00–17:00', 'Morning':'09:00–12:00', 'Full day':'09:00–17:00'}[slot(b)])
	const status = b => ({request:'Awaiting reply', proposal: b.change === 'waiting' ? 'Checking availability' : b.change ? 'New quote' : 'Ready to review', payment:'Payment due', order:'Confirmed'}[b.step])
	const nextLabel = b => ({request:'View request', proposal:'Review proposal', payment:'Check payment', order:'View booking'}[b.step])
	const url = b => b.step + '/' + b.id
	const group = b => ({request:'requests',proposal:'proposals',payment:'proposals',order:'orders'}[b.step])

	const action = (label, cmd, cls = 'btn') => `<button type="button" class="${cls}" data-bk="${cmd}">${label}</button>`
	const link = (label, to, cls = 'btn') => `<a href="#${to}" class="${cls}">${label}</a>`
	const back = (label = 'My travel', to = 'travel') => link(icon('left') + label, to, 'bk-back')
	const tag = b => `<span class="bk-status bk-status--${b.step}">${icon(b.step === 'order' ? 'check' : 'clock')} ${status(b)}</span>`
	const meta = b => `<div class="bk-meta"><span>${icon('calendar')}${range(b)}</span><span>${icon('people')}${count(b)}</span></div>`
	const image = b => photo(b)
		? `<img class="bk-photo" src="${e(photo(b))}" alt="">`
		: `<span class="bk-photo bk-fallback">${icon('map')}</span>`
	const row = (left, right) => `<div class="bk-row"><span>${left}</span><strong>${right}</strong></div>`
	const header = (symbol, text) => `<h2 class="bk-heading">${icon(symbol)}${text}</h2>`
	const card = body => `<section class="bk-card">${body}</section>`
	const actions = (...buttons) => `<div class="bk-actions">${buttons.join('')}</div>`
	const notice = (title, body) => `<div class="bk-note">${icon('shield')}<div><strong>${title}</strong><p>${body}</p></div></div>`
	const mini = b => `<div class="bk-mini">${image(b)}<div><span class="eyebrow">${description(b)}</span><h2>${name(b)}</h2></div></div>${meta(b)}`
	const remarks = b => b.notes ? `<p class="bk-comment">${e(b.notes)}</p>` : ''
	const badge = text => `<span class="bk-flag">${text}</span>`
	const simulation = `<small class="bk-demo">Design preview · No money changes hands.</small>`

	function travel(q) {
		const selected = Object.hasOwn(tabs, q.get('tab')) ? q.get('tab') : 'all'
		const list = records.filter(b => selected === 'all' || group(b) === selected)
		const nav = Object.entries(tabs).map(([id,label]) =>
			`<a href="#travel?tab=${id}" ${id === selected ? 'aria-current="page"' : ''}>${label}</a>`).join('')
		const cards = list.map(b => `<a class="bk-item" href="#${url(b)}">
			<div class="bk-thumb">${image(b)}${tag(b)}</div>
			<div class="bk-overview"><span class="eyebrow">${description(b)}</span><h2>${name(b)}</h2>
			${meta(b)}
			<div class="bk-read"><small>${number(b)}</small><span>${nextLabel(b)} ${icon('arrow')}</span></div></div></a>`).join('')
		return `<div class="bk-title"><div><span class="eyebrow">Welcome, ${e(D.firstName())}</span><h1>My <em>travel</em></h1></div>
			${link(icon('plus') + 'Plan a trip','custom','btn outline')}</div>
			<nav class="bk-tabs" aria-label="Filter trips">${nav}</nav>
			${list.length ? `<div class="bk-list">${cards}</div>` : `<div class="bk-empty"><h2>No ${tabs[selected].toLowerCase()} yet</h2><p>Start with a trip idea or choose a local host.</p>${actions(link('Explore trips', 'trips'),link('Meet our hosts', 'hosts','btn outline'))}</div>`}`
	}

	function layout(b, heading, content, panel, returnLink = back()) {
		const labels = ['Request', 'Proposal', 'Payment', 'Booking']
		const active = ['request', 'proposal', 'payment', 'order'].indexOf(b.step)
		return `${returnLink}
			<div class="bk-head"><div><span class="eyebrow">${description(b)} · ${number(b)}</span><h1>${heading}</h1></div>${tag(b)}</div>
			<ol class="bk-progress" aria-label="Booking status">${labels.map((label,i) =>
				`<li class="${i <= active ? 'bk-past' : ''}" ${i === active ? 'aria-current="step"' : ''}><span>${i < active ? icon('check') : i + 1}</span>${label}</li>`).join('')}</ol>
			<div class="bk-layout"><div class="bk-stack">${content}</div><aside class="bk-stack">${panel}</aside></div>`
	}

	function hostInfo(b, preview = false) {
		const person = host(b)
		const text = person ? `<div class="bk-face">${D.face(person.id)}</div><div><strong>${e(person.name)}</strong><p>${e(person.tag)}</p></div>` :
			preview || b.change === 'waiting'
				? '<div><strong>Host matching</strong><p>iswink will check your language and availability.</p></div>'
				: '<div><strong>Local host arranged by iswink</strong><p>Contact iswink for details about your host.</p></div>'
		return `<div class="bk-person">${text}${person ? link('Profile' + icon('out'), 'host/' + person.id, 'bk-inline') : ''}</div>
			${row('City', e(D.cities.find(c => c.id === person?.city)?.name || place(b)))}
			${row('Date', solo(b) ? range(b) : format(hostDay(b)))}
			${row('Time', preview && !b.slot ? 'To be arranged' : hours(b))}
			${row('Language', e(b.language || 'English'))}`
	}

	function request(b) {
		const data = card(mini(b) + row('Request', description(b)) + row('Destination', e(place(b))) + remarks(b))
		const local = hasHost(b) ? card(header('people','Your host preference') + hostInfo(b, true) + '<p>We’ll confirm availability before you book.</p>') : ''
		const steps = card(header('chat','What happens next?') + `<p>${solo(b) ? 'iswink will check your preferred host, time and fee.' : 'Your planner will email you to discuss your route and send a proposal.'} ${b.type === 'full' ? 'iswink will also check availability for the host service.' : ''}</p>
			<div class="bk-preview"><strong>Preview a reply</strong><p>Skip ahead to a sample quote for this request.</p>${action('View sample proposal ' + icon('arrow'),'quote')}</div>`)
		return layout(b, 'Request <em>received</em>', data + local, steps + link('Back to my travel','travel','bk-inline'))
	}

	function itinerary(b) {
		const list = D.routeDays?.[b.trip] || Array.from({length:Math.min(31, length(b))},(_,i) =>
			(i === 0 ? 'Arrival and orientation' : i + 1 === length(b) ? 'Free time and departure' : 'Exploring ' + place(b)))
		const days = list.map((title,i)=> `<li><time>${b.date ? format(plus(b.date, i), true) : 'Day ' + (i+1)}</time><div>${e(title)}
			${hasHost(b) && hostDay(b) && hostDay(b) === plus(b.date, i) ? `<small>${slot(b)} with ${e(host(b)?.name || 'a local host')}</small>` : ''}</div></li>`).join('')
		return `<ol class="bk-days">${days}</ol>`
	}
	function overview(b) {
		return `<section class="bk-card bk-hero">
			${image(b)}
			<div><h2>${name(b)}</h2>${meta(b)}
			${action((b.step === 'order' ? 'Meeting point & support' : b.change === 'waiting' ? 'View quote status' : 'Review quote & options') + icon('chevron'), 'jump', 'bk-inline bk-jump')}
			${solo(b) ? hostInfo(b) : itinerary(b)}
			${remarks(b)}</div></section>`
	}
	function price(b) {
		return `<div class="bk-cost">
			${solo(b) ? '' : row('Trip<small>Pay the agency directly</small>', tripPrice(b))}
			${hasHost(b) ? row('Local host<small>Pay iswink</small>', hostPrice(b)) : ''}
		</div>`
	}
	function policy(b) {
		return `<div class="bk-policy">${!solo(b) ? `<details><summary>Travel contract & insurance ${icon('chevron')}</summary>
			<p>Your licensed travel agency provides the itinerary, contract, price breakdown and insurance terms. Confirm exclusions, cancellation dates and cover in the agency’s paperwork before paying them.</p></details>` : ''}
			${hasHost(b) ? `<details><summary>Host service & support ${icon('chevron')}</summary>
			<p>iswink checks each host’s identity and profile. Your quote covers the agreed hours. Tickets, food and transport are separate unless included in writing. Contact iswink for schedule changes.</p></details>` : ''}
		</div>`
	}

	function proposal(b) {
		const waiting = b.change === 'waiting'
		const revised = b.change === 'quoted'
		const show = revised ? {...b, ...b.extra, type:'full'} : b
		const local = show.type === 'full' ? card(header('people', revised ? 'New host service' : 'Your local host') + hostInfo(show) + remarks({notes:show.hostNotes})) : ''
		const addLink = `<a href="#add/${b.id}" class="bk-add">${icon('plus')}<span><strong>Add a local host</strong><small>Choose a day for a little local insight.</small></span>${icon('arrow')}</a>`
		const pending = waiting ? card(header('clock','Checking availability') + hostInfo({...b,...b.extra}, true) +
			'<p>Your trip price stays the same. We’ll confirm the host and fee before you decide.</p>') : ''
		const options = waiting
			? `<div class="bk-preview"><strong>Host quote pending</strong><p>Skip ahead to a sample reply from iswink.</p>${action('Preview host quote', 'reply')}</div>`
			: action(solo(b) ? 'Confirm host' : hasHost(show) ? 'Confirm both services' : 'Confirm trip only', 'confirm')
		const heading = waiting ? 'Your original quote' : revised ? 'Updated quote' : 'Your quote'
		const panel = card(`<h2>${heading}</h2>` + price(show) +
			(revised ? notice('Original trip unchanged', 'Only the local host fee is new.') : '') +
			(!b.change && b.type === 'trip' ? addLink : '') + policy(show) +
			actions(options, b.change ? action(waiting ? 'Withdraw host request' : 'Keep original trip', 'remove', 'bk-inline') : '') +
			(!waiting ? '<small>You’ll review payment instructions next.</small>' : ''))
		const main = pending + overview(show) + local
		return layout(b, revised ? 'Your updated <em>proposal</em>' : 'Your <em>proposal</em>', main, panel + link('Questions about your proposal?', 'help', 'bk-inline'))
	}

	function add(b) {
		const limit = b.trip === 'family' ? 3 : Math.min(length(b), 31)
		const dates = Array.from({length:limit}, (_, i) => {
			const date = plus(b.date, i)
			return `<option value="${date}" ${i === Math.min(1,limit-1) ? 'selected' : ''}>Day ${i+1} · ${format(date)}</option>`
		}).join('')
		const choices = D.hosts.filter(h => h.city === city(b)?.id)
		const people = choices.map(person => `<label class="bk-choice"><input type="radio" name="host" value="${person.id}"><span class="bk-face">${D.face(person.id)}</span>
			<span><strong>${e(person.name)}</strong><small>${e(person.tag)}</small></span></label>`).join('')
		const form = `<form class="bk-form" data-bk-form="add">
			<h2>When would you like company?</h2>
			<p>${b.trip === 'family' ? 'Choose one of your three days in Chengdu.' : 'Choose a time within your current itinerary.'}</p>
			<div class="bk-fields"><label>Date<select name="hostDate">${dates}</select></label>
				<label>Time<select name="slot"><option value="Afternoon">Afternoon · 14:00–17:00</option><option value="Morning">Morning · 09:00–12:00</option><option value="Full day">Full day · 09:00–17:00</option></select></label></div>
			<fieldset><legend>Host preference</legend>${people}
			<label class="bk-choice"><input type="radio" name="host" value="" checked><span><strong>Ask iswink to match me</strong><small>We’ll check availability in ${e(place(b))}.</small></span></label></fieldset>
			<label>Preferred language<input name="language" value="${e(b.language || 'English')}" required maxlength="60"></label>
			<label>Anything to plan around? <small>Optional</small><textarea rows="3" name="hostNotes" maxlength="900" placeholder="A short walk, tea in the park or time to rest…"></textarea></label>
			${actions('<button type="submit" class="btn">Request a host quote</button>',link('Keep original trip','proposal/' + b.id,'bk-inline'))}
		</form>`
		return layout(b, 'Add a <em>local host</em>', card(form), card(mini(b) + price(b) + notice('Your trip stays in place','Review the host fee separately before confirming.')), back('Back to proposal','proposal/' + b.id))
	}
	function payment(b) {
		const agency = solo(b) ? '' : card(header('map','Travel agency') + row('Private trip', tripPrice(b)) +
			(b.paidTrip ? badge('Agency payment recorded') : `<p>Use the payment instructions in your travel agency’s contract. Check the agency name, insurance and amount before sending funds directly.</p>
			${action('Preview agency receipt', 'agency', 'btn outline')}`))
		const local = !hasHost(b) ? '' : card(header('people','iswink') + row('Local host',hostPrice(b)) +
			(b.paidHost ? badge('Host fee paid') : `<p>${e(host(b)?.name || 'Your local host')} · ${solo(b) ? range(b) : format(hostDay(b))} · ${hours(b)}</p>
			${action('Simulate host payment', 'pay')}`))
		return layout(b, 'Payment <em>details</em>', simulation + agency + local, card(mini(b) + policy(b) + notice('Payment support',solo(b) ? 'Contact iswink about the host fee.' : 'For a trip payment, contact the agency named in your contract. iswink can help with complaints.') + link('Get help', 'help', 'bk-inline')))
	}

	function order(b) {
		const details = card(header('pin', 'Meeting point') +
			row('Date', format(b.date)) +
			row('Meet at', solo(b) ? hours(b).split('–')[0] + ' · Your hotel lobby' : '09:00 · Your hotel lobby') +
			`<p>${solo(b) ? 'For a change of plan, contact iswink.' : 'For itinerary changes, contact your contracted travel agency.'}</p>`)
		const local = b.type === 'full' ? card(header('people','Your host') + hostInfo(b) + '<p>Meet your host at your hotel lobby.</p>') : ''
		const share = `<a class="bk-inline" href="#${shareHash(b)}">${icon('share')} Preview shared itinerary</a>`
		const panel = details + card(header('check','Payment summary') + price(b) + badge('Payment complete') + policy(b)) +
			card(header('chat','Booking support') + actions(
				link(b.feedback ? 'View report' : 'Report a problem','feedback/' + b.id, 'bk-inline'),
				link(b.review ? 'Read your review' : 'Leave a review', 'review/' + b.id, 'bk-inline'),share))
		return layout(b, 'Booking <em>confirmed</em>', overview(b) + local, panel)
	}

	function report(b, review) {
		const kind = review ? 'review' : 'feedback'
		const saved = b[kind]
		const service = `<label>Service<select name="service">
			${solo(b) ? '' : '<option>Trip arranged by agency</option>'}
			${hasHost(b) ? '<option>Local host service</option>' : ''}</select></label>`
		const stars = `<fieldset><legend>Rating</legend><div class="bk-score">
			${[1,2,3,4,5].map(n => `<label><input type="radio" required name="score" value="${n}"><span>${n}${icon('star')}</span></label>`).join('')}</div></fieldset>`
		const intro = review ? 'What stood out to you?' : 'How can we help?'
		const summary = review ? 'Your review is saved in this preview.' : 'Your report is saved in this preview. In a live booking, iswink would investigate the issue and discuss the outcome under the applicable terms.'
		const result = saved ? `${badge(review ? 'Review saved' : 'Report recorded')}<p>${summary}</p>
			${row('Service',e(saved.service))}${review ? row('Rating', saved.score + ' / 5') : row('Reference', 'HELP-' + number(b))}
			${remarks({notes:saved.content})}${link('Back to booking','order/' + b.id)}` : `<form data-bk-form="${kind}" class="bk-form">
			<h2>${intro}</h2>${service}${review ? stars : ''}
			<label>${review ? 'Your experience' : 'Describe the issue and your preferred resolution'}<textarea name="content" rows="5" required maxlength="1500"></textarea></label>
			<small>Use sample details only. Nothing is sent or published.</small>
			${actions(`<button class="btn" type="submit">${review ? 'Save review' : 'Submit report'}</button>`, link('Cancel','order/'+b.id,'bk-inline'))}</form>`
		return `${back('Back to booking','order/' + b.id)}<h1>${review ? 'Leave a review' : 'Report a problem'}</h1>
			<div class="bk-layout">${card(result)}<aside class="bk-stack">${card(mini(b) + row('Booking',number(b)))}${notice('Your privacy', 'Please leave out phone numbers, passport details and payment information.')}</aside></div>`
	}

	// A shared link contains only a public trip or city slug and its schedule.
	function shareHash(b) {
		return 'shared/' + (trip(b)?.id || city(b)?.id || 'china') + '?' + new URLSearchParams({start:b.date || '', days:String(length(b))})
	}
	function shared(id,q) {
		const t = D.trips.find(item=>item.id === id)
		const c = D.cities.find(item=>item.id === id)
		const first = q.get('start')
		const days = Math.min(31, Math.max(1,parseInt(q.get('days'),10) || 1))
		const date = /^\d{4}-\d{2}-\d{2}$/.test(first) && !isNaN(keyDate(first)) ? first : ''
		const record = {type:'trip',trip:t?.id,city:c?.name || 'China',date, end:plus(date,days-1)}
		const owner = records.find(item => item.step === 'order' && shareHash(item) === 'shared/' + id + '?' + q)
		return `<div class="bk-share">
			${owner ? back('Back to booking','order/' + owner.id) : ''}
			<span class="eyebrow">Shared itinerary</span>
			<h1>${e(t?.title || c?.name || 'China')}</h1>
			${card(`<h2>${range(record)}</h2>${t ? itinerary(record) : row('Destination',e(record.city))}`)}
			${notice('Itinerary only', 'This shared view leaves out names, private notes, meeting points and prices.')}
			${action(icon('share') + 'Copy preview link','copy')}
			<div id="bk-copy" hidden><label>Copy this address<input readonly value="${e(location.href)}"></label></div></div>`
	}
	async function copy() {
		try {
			await navigator.clipboard.writeText(location.href)
			D.toast('Preview link copied')
		} catch {
			const field = D.view.querySelector('#bk-copy')
			if (field) {
				field.hidden = false
				field.querySelector('input').select()
			}
		}
	}

	function askQuote(b) {
		if (hasHost(b) && !b.host) b.host = match(b)?.id
		if (!b.date) b.date = '2027-04-12'
		b.step = 'proposal'
	}
	function update(b, cmd) {
		if (cmd === 'quote' && b.step === 'request') askQuote(b)
		if (b.step === 'proposal') {
			if (cmd === 'reply' && b.change === 'waiting') {
				b.change = 'quoted'
				if (!b.extra.host) b.extra.host = match({...b,...b.extra})?.id
			}
			if (cmd === 'remove') {
				delete b.change
				delete b.extra
				D.toast('Original trip kept')
			}
			if (cmd === 'confirm' && b.change !== 'waiting') {
				if (b.extra) Object.assign(b, b.extra, {type:'full'})
				delete b.change
				delete b.extra
				b.step = 'payment'
			}
		}
		if (b.step === 'payment') {
			if (cmd === 'agency' && !solo(b)) b.paidTrip = true
			if (cmd === 'pay' && hasHost(b)) b.paidHost = true
			if ((solo(b) || b.paidTrip) && (!hasHost(b) || b.paidHost)) b.step = 'order'
		}
	}
	function changed(b, target = url(b)) {
		save()
		if (location.hash === '#' + target) {
			render(...target.split('/'))
			window.scrollTo(0,0)
			const heading = D.view.querySelector('h1')
			heading.tabIndex = -1
			heading.focus({preventScroll:true})
		} else D.go(target)
	}
	function bind(b) {
		const body = D.view.querySelector('.bk')
		body.addEventListener('click', event => {
			const btn = event.target.closest('[data-bk]')
			if (!btn) return
			if (btn.dataset.bk === 'copy') return copy()
			if (btn.dataset.bk === 'jump') {
				const panel = body.querySelector('aside')
				panel.tabIndex = -1
				panel.focus({preventScroll:true})
				panel.scrollIntoView({block:'start'})
				return
			}
			if (!b) return
			update(b, btn.dataset.bk)
			changed(b)
		})
		body.addEventListener('submit', event => {
			const form = event.target
			const kind = form.dataset.bkForm
			if (!kind || !b) return
			event.preventDefault()
			const data = Object.fromEntries(new FormData(form))
			if (kind === 'add') {
				b.extra = data
				b.change = 'waiting'
				changed(b)
			} else if (kind === 'feedback' || kind === 'review') {
				if (!data.content.trim()) {
					form.elements.content.focus()
					return D.toast('Please enter a message')
				}
				b[kind] = data
				changed(b, kind + '/' + b.id)
			}
		})
	}
	function render(page,id,q) {
		const b = records.find(r => r.id === id)
		const titles = {travel:'My travel', request:'Request', proposal:'Proposal', add:'Add a local host', payment:'Payment details', order:'Your booking', feedback:'Report a problem', review:'Your review', shared:'Shared itinerary'}
		D.title(titles[page])
		let html
		if (page === 'travel') html = travel(q)
		else if (page === 'shared') html = shared(id,q)
		else if (!b) html = `<h1>Booking unavailable</h1><p>Open a sample trip in this preview.</p>${link('My travel','travel')}`
		else if (page === 'add' && b.step === 'proposal' && b.type === 'trip' && !b.change) html = add(b)
		else if ((page === 'feedback' || page === 'review') && b.step === 'order') html = report(b,page === 'review')
		else if (b.step !== page) html = `${back()}<h1>This trip has been updated</h1>${card(mini(b) + actions(link(nextLabel(b), url(b))))}`
		else html = ({request, proposal, payment, order})[page](b)
		D.view.innerHTML = `<div class="wrap bk">${html}</div>`
		bind(b)
	}
	D.register(paths,render)
})()
