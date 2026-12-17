// Bind the new visual components to the shared, preview-only page sections.
const applyClass = (selector, names) => $$(selector).forEach(el => el.classList.add(...names.split(' ')))
const updateText = (selector, text) => { $(selector).textContent = text }
const labelMenu = (i, text) => {
	navItems[i] = text
	$('[data-menu="' + i + '"]').firstChild.textContent = text
}
labelMenu(0, 'Destinations')
labelMenu(1, 'Private tours')
labelMenu(2, 'Experiences')
labelMenu(3, 'Travel tips')
updateText('nav a[href="#ideas"]', 'Trip ideas')
updateText('nav a[href="#team"]', 'Our team')
const hostsLink = document.createElement('a')
hostsLink.href = '#companion'
hostsLink.textContent = 'Local hosts'
$('[data-menu="1"]').after(hostsLink)

updateText('.selector button:first-child b', 'Private tours')
updateText('.selector button:last-child b', 'Local hosts')
for (const btn of $$('.selector button')) btn.setAttribute('aria-label', $('b',btn).textContent)
updateText('#why h2', 'Why travel with iswink?')
updateText('#why .section-title p', 'Local expertise and personal care, from the first idea to the last stop.')
updateText('#planner h2', 'Start planning your trip')
updateText('#inquiry h3', 'Tell us about your trip')
updateText('#inquiry > p', 'Start with a few details. The first conversation is free.')
updateText('#inquiry .button', 'Review my trip request')
$('#inquiry .button').insertAdjacentHTML('beforeend', icon('right'))
updateText('#ideas h2', 'Trips to make your own')
updateText('#companion .intro .eyebrow', 'Local hosts')
updateText('#companion h2', 'Spend a day with a local')
updateText('#companion .intro > p', 'Choose an occasion to see how a host can help with a few hours or a full day in the city.')
updateText('#companion .intro > .button', 'Find a local host')
$('#companion .intro > .button').insertAdjacentHTML('beforeend', icon('right'))
updateText('#team h2', 'Meet the people behind your trip')
updateText('#team .section-title p', 'Get to know our planners and local hosts.')
updateText('#options h2', 'Choose how we can help')
updateText('#options .section-title p', 'Select a service to see what happens next.')
updateText('#process h2', 'From first idea to departure')
updateText('#footer a[href="#companion"]', 'Meet local hosts')

applyClass('.wrap:not(.banner-box)', 'iw-container')
applyClass('.pad', 'iw-section')
applyClass('.logo img', 'iw-logo')
applyClass('h1', 'iw-display')
applyClass('h2', 'iw-heading')
applyClass('h3', 'iw-title')
applyClass('.lead', 'iw-lead')
applyClass('.eyebrow', 'iw-label')
applyClass('.hero .button', 'iw-action')
applyClass('.menu-toggle,.account button,.autoplay,#replay,#news button', 'iw-icon')
applyClass('.text-link,.summary > span', 'iw-link')
applyClass('.selector button', 'iw-tab')
applyClass('.choices button,.packages button,.scenarios button', 'iw-choice')
applyClass('.cards,.steps-grid', 'iw-grid-cards')
applyClass('.cards button', 'iw-card')
applyClass('.cards .photo,.cards .portrait', 'iw-photo')
applyClass('.duration', 'iw-badge')
applyClass('#inquiry,#steps,.messages', 'iw-panel')
applyClass('.fields input,.fields textarea', 'iw-input')
applyClass('.error', 'iw-error')
applyClass('.split,.order,#faq .wrap', 'iw-grid')
applyClass('#process ol,#trust .facts', 'iw-grid-cards')
for (const img of $$('.logo img')) {
	img.width = 164
	img.height = 40
}
for (const el of $$('.trip-card .photo img')) {
	el.width = 600
	el.height = 400
}
for (const input of $$('.fields input[required]')) $('#hint-' + input.name).setAttribute('aria-live', 'polite')
for (const card of $$('.cards button')) {
	const body = $('.summary', card)
	body.replaceWith(...body.childNodes)
}
// Supply a non-swipe option for touch, keyboard and narrow desktop windows.
for (const rail of $$('.cards')) {
	const root = rail.closest('section')
	rail.id = root.id + '-list'
	const control = document.createElement('div')
	control.className = 'rail-control'
	control.innerHTML = '<button class="iw-icon" aria-label="Previous item">' + icon('right') + '</button><span aria-live="polite"></span><button class="iw-icon" aria-label="Next item">' + icon('right') + '</button>'
	rail.after(control)
	const buttons = $$('button', control)
	const sync = () => {
		if (!rail.clientWidth) return
		const cells = Array.from(rail.children)
		const end = rail.scrollWidth - rail.clientWidth
		const distance = el => Math.abs(Math.min(end, el.offsetLeft - cells[0].offsetLeft) - rail.scrollLeft)
		const i = cells.reduce((best, el, n) => distance(el) < distance(cells[best]) ? n : best, 0)
		rail.dataset.current = i
		const label = (i+1) + ' / ' + cells.length
		if ($('span',control).textContent !== label) $('span',control).textContent = label
		buttons[0].disabled = rail.scrollLeft <= 1
		buttons[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1
	}
	buttons.forEach((b,i) => {
		b.setAttribute('aria-controls', rail.id)
		b.onclick = () => {
			const next = rail.children[Number(rail.dataset.current) + (i ? 1 : -1)]
			if (next) rail.scrollTo({ left: next.offsetLeft - rail.children[0].offsetLeft, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' })
		}
	})
	rail.addEventListener('scroll', sync, {passive:true})
	new ResizeObserver(sync).observe(rail)
}
