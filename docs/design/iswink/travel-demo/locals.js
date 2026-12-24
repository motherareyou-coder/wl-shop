;(() => {
	const D = window.D
	const { esc, icon, face } = D
	const cities = D.cities.filter(c => D.hosts.some(h => h.city === c.id))
	const cityFor = id => cities.find(c => c.id === id)
	const hostFor = id => D.hosts.find(h => h.id === id)
	const tripFor = host => D.trips.find(t => t.host === host.id)
	const cityName = host => cityFor(host.city).name
	const photo = f => '../../homepage-concepts/media/' + f + '.webp'
	const active = key => D.get('local:' + key, {})
	const avatar = host => `<span class="lo-avatar" aria-hidden="true">${face(host.id)}</span>`
	const badge = () => `<span class="lo-badge" role="img" aria-label="Verified host" title="Identity checked by iswink">${icon('shield')}</span>`
	const crumb = links => `<nav aria-label="Breadcrumb" class="lo-crumb">${links.map(([label, url]) => url ? `<a href="#${url}">${label}</a>` : `<span aria-current="page">${label}</span>`).join('<span aria-hidden="true">/</span>')}</nav>`
	const byline = host => `<a href="#host/${host.id}" class="lo-byline">${avatar(host)}<span><strong>${host.name} ${badge()}</strong><small>${cityName(host)} · Local host</small></span></a>`
	const pin = place => `<span class="lo-place">${icon('pin')} ${place}</span>`
	const image = (src, alt, eager) => `<img width="1200" height="800" src="${src}" alt="${alt}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`

	const profiles = {
		mei: {
			intro: 'I know where to pause for tea after a morning with the pandas.',
			tags: ['Family days', 'Teahouses', 'Easy walks'],
			case: 'The children were excited about the pandas. Their grandparents wanted time to rest. See how we balanced the two in Chengdu.',
		},
		jian: {
			intro: 'I follow the old lanes for courtyard stories and hot flatbread.',
			tags: ['History', 'Photography', 'City walks'],
			case: 'There’s a quieter side to Beijing beyond the palace courtyards. See where a walk through the lanes fits into a first visit.',
		},
		lin: {
			intro: 'Come to the market with me and meet the people behind the indigo.',
			tags: ['Crafts', 'Markets', 'Easy walks'],
			case: 'From folded cloth to the final rinse, a hands-on visit to an indigo workshop changed the pace of this trip.',
		},
		chen: {
			intro: 'I collect little coffee windows and stories about Shanghai’s old houses.',
			tags: ['Architecture', 'Business visits', 'City walks'],
			case: 'A few streets, a handful of historic buildings and time to look up. Read about a walk in the shade of the plane trees.',
		},
	}

	const notes = [
		{
			id: 'mei', host: 'mei', place: 'People’s Park', date: '18 May', likes: 34,
			title: 'My favourite table under the trees', photo: photo('chengdu-park-teahouse'),
			text: [
				'I like the tables near the water. My dad can put his feet up while the kids count the boats.',
				'We order jasmine tea, open a deck of cards and let the afternoon drift by. When the paths get busy, there’s always something interesting to watch from that table.',
				'If you’re visiting with grandparents, leave this part of the day open. Sometimes the shortest walk ends up being the longest memory.',
			],
			replies: [['Sam', 'Is there space for a stroller?'], ['Mei', 'I’d try the tables along the outside edge. There’s more room to park it there.']],
		},
		{
			id: 'jian', host: 'jian', place: 'Beijing hutongs', date: '16 May', likes: 28,
			title: 'The long way to breakfast', photo: photo('beijing-hutong-red-lanterns'),
			text: [
				'The shortest way to my favourite sesame flatbread takes five minutes. I usually take twenty.',
				'I follow the lane past the old chessboard, where half a dozen neighbours gather to give advice to the two who are actually playing. Around the corner you can smell the sesame before you see the oven.',
				'If you’re joining me in the morning, save room for a second flatbread. We can share one on the way back.',
			],
			replies: [['Mia', 'Can we take this route on foot?'], ['Jian', 'Yes, I always walk it. It’s much easier to stop for snacks that way.']],
		},
		{
			id: 'lin', host: 'lin', place: 'Zhoucheng, Dali', date: '13 May', likes: 41,
			title: 'How I made these little stars', photo: photo('yunnan-indigo-tie-dye'),
			text: [
				'The white stars started as tiny pinches of cotton. I wrapped each one with thread before dipping the cloth in indigo.',
				'My favourite moment is the first minute after lifting the fabric out. The colour deepens as the air reaches it. Then comes the very slow job of cutting all those threads.',
				'No two stars came out the same. I’ve kept this piece to wrap the fruit I buy at the market.',
			],
			replies: [['Kim', 'Would a beginner enjoy this?'], ['Lin', 'Absolutely. I’d start with a small square and a few simple knots.']],
		},
		{
			id: 'chen', host: 'chen', place: 'Wukang Road', date: '10 May', likes: 22,
			title: 'An hour on Wukang Road', photo: photo('shanghai-wukang-road-lane-house'),
			text: [
				'I start at a tiny coffee window and head for the shady side of the street, with no particular destination in mind.',
				'On my last walk I counted the different shapes of the balconies. Rounded corners, iron rails, a row of plants hanging over the street. It’s a good reason to slow down.',
				'Bring a camera if you like, but keep to the pavement. The lanes behind those gates are still people’s homes.',
			],
			replies: [['Jamie', 'When do you go?'], ['Chen', 'Early on a weekday, while the neighbourhood is still waking up.']],
		},
		{
			id: 'pandas', host: 'mei', place: 'Chengdu', date: '8 May', likes: 30,
			title: 'A morning at panda pace', photo: photo('chengdu-panda-cubs'),
			text: [
				'The first family I took to see the pandas taught me to bring a sketchbook. Their daughter stopped at the first enclosure and started drawing.',
				'We spent the next half hour looking at the shape of a paw, the angle of an ear and how a bamboo stalk bends. We saw fewer enclosures and looked much more closely.',
			],
			replies: [['Liv', 'The sketchbook is such a good idea for our little one.']],
		},
		{
			id: 'park', host: 'jian', place: 'Temple of Heaven', date: '6 May', likes: 19,
			title: 'The first song of the day', photo: photo('beijing-temple-of-heaven'),
			text: [
				'I heard a chorus before I saw the group beneath the cypresses. Someone had brought a little stool and a folder of sheet music.',
				'We stood at the edge, listening. I love showing visitors this side of the park before we look at the blue tiles and imperial architecture.',
			],
			replies: [['Lou', 'I’d love to hear the morning music.']],
		},
		{
			id: 'market', host: 'lin', place: 'Lijiang, Yunnan', date: '3 May', likes: 16,
			title: 'What I bring back from the market', photo: photo('yunnan-lijiang-old-town'),
			text: [
				'When I visit Lijiang, I go to the market with an empty basket and come home with herbs, something sweet and a new idea for dinner.',
				'If we go together, we’ll start with one slow lap. Pick something you haven’t seen before and I’ll help you ask the seller how they use it at home.',
			],
			replies: [['Nora', 'I’d love to learn the names of some local herbs.']],
		},
		{
			id: 'river', host: 'chen', place: 'Shanghai', date: '1 May', likes: 20,
			title: 'My walk before the lights come on', photo: cityFor('shanghai').photo,
			text: [
				'My favourite time to watch the river is just before sunset. There’s enough light to pick out all the different boats.',
				'We take a slow walk, then stop and turn around. The buildings we passed in daylight look entirely different against the evening sky.',
			],
			replies: [['Leo', 'I’ll bring my camera!']],
		},
	]

	// Host discovery keeps usable filter state in the URL, including browser history.
	function renderHosts(q) {
		const selected = {
			city: cityFor(q.get('city'))?.id || '',
			lang: q.get('lang') || '',
			interest: q.get('interest') || '',
		}
		const filters = [
			['city', 'City', 'All cities', cities.map(c => [c.id, c.name])],
			['lang', 'Language', 'Any language', [...new Set(D.hosts.flatMap(h => h.languages))].sort().map(l => [l, l])],
			['interest', 'Interests', 'Any interest', [...new Set(D.hosts.flatMap(h => profiles[h.id].tags))].sort().map(t => [t, t])],
		]
		for (const [key, , , options] of filters) {
			if (!options.some(([value]) => value === selected[key])) selected[key] = ''
		}
		const matches = D.hosts.filter(h => (!selected.city || h.city === selected.city)
			&& (!selected.lang || h.languages.includes(selected.lang))
			&& (!selected.interest || profiles[h.id].tags.includes(selected.interest)))
		const ask = `#enquiry${selected.city ? '?city=' + selected.city : ''}`

		D.title('Find a local host')
		D.view.innerHTML = `<div class="wrap lo-shell">
			<div class="lo-intro">
				<div><div class="eyebrow">Local hosts in China</div>
				<h1>Find your <em>local host</em></h1>
				<p>Choose someone for an afternoon or several days, even if your trip is already booked.</p></div>
				<a class="link" href="#stories">Read their local stories ${icon('arrow')}</a>
			</div>
			<form class="lo-filters" aria-label="Filter local hosts">
				${filters.map(([key, label, empty, options]) => `<label><span>${label}</span>
					<select name="${key}"><option value="">${empty}</option>${options.map(([v, t]) =>
						`<option value="${esc(v)}"${selected[key] === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>
					${icon('chevron')}</label>`).join('')}
				<a class="lo-clear" href="#hosts">Clear filters</a>
			</form>
			<div class="lo-meta"><strong>${matches.length} ${matches.length === 1 ? 'host' : 'hosts'}${selected.city ? ' in ' + cityFor(selected.city).name : ''}</strong>
				<span>${icon('shield')} Identity checked by iswink</span></div>
			${matches.length ? `<div class="lo-cards">${matches.map(h => `<a class="lo-person" href="#host/${h.id}">
				<div class="lo-portrait">${face(h.id)}${pin(cityName(h))}</div>
				<h2>${h.name} ${badge()} ${icon('arrow')}</h2>
				<p>${profiles[h.id].intro}</p>
				<div class="lo-langs">${icon('globe')} ${h.languages.join(' · ')}</div>
			</a>`).join('')}</div>` : `<section class="lo-empty"><h2>No hosts match those filters</h2>
				<p>Try a different language or interest, or ask us to help you find someone.</p>
				<a href="#hosts" class="btn outline">See all hosts</a></section>`}
			<section class="lo-invite">
				<div><h2>Want help choosing?</h2>
				<p>Tell us where you’re going and who’s travelling. We’ll suggest a host and check their dates.</p></div>
				<a class="btn" href="${ask}">Ask for a match ${icon('arrow')}</a>
			</section>
			<p class="lo-join">Live in China and love showing visitors around? <a href="#join" class="link">Become a host ${icon('arrow')}</a></p>
		</div>`
		const form = D.view.querySelector('.lo-filters')
		form.addEventListener('change', () => {
			const q = new URLSearchParams()
			for (const [key, value] of new FormData(form)) if (value) q.set(key, value)
			D.go(q.toString() ? 'hosts?' + q : 'hosts')
		})
		form.addEventListener('submit', e => e.preventDefault())
	}

	// Each post has one shared reaction thread, whether viewed in a feed or on its own.
	function reactions(post) {
		const { liked, comments = [] } = active(post.id)
		const count = post.replies.length + comments.length
		return `<div class="lo-reactions">
			<button type="button" data-like="${post.id}" aria-pressed="${!!liked}" aria-label="Like this story">${icon('heart')} <span>${post.likes + Number(!!liked)}</span></button>
			<a href="#post/${post.id}?reply=1" aria-label="${count} comments, add a comment">${icon('chat')} ${count}</a>
		</div>`
	}

	function note(post, topLevel = false) {
		const heading = topLevel === true ? 'h2' : 'h3'
		const host = hostFor(post.host)
		return `<article class="lo-note">
			<a href="#post/${post.id}" class="lo-photo">${image(post.photo, post.place)}${pin(post.place)}</a>
			<div class="lo-details">
				<div class="lo-credit">${byline(host)}<time>${post.date}</time></div>
				<a class="lo-read" href="#post/${post.id}"><${heading}>${post.title}</${heading}><p>${post.text[0]}</p></a>
				<div class="lo-last">${reactions(post)} <a class="link" href="#post/${post.id}">Read story ${icon('arrow')}</a></div>
			</div>
		</article>`
	}

	function listenLikes() {
		for (const button of D.view.querySelectorAll('[data-like]')) {
			button.addEventListener('click', () => {
				if (!D.get('user', true)) return D.go('login')
				const post = notes.find(n => n.id === button.dataset.like)
				const state = active(post.id)
				state.liked = !state.liked
				D.set('local:' + post.id, state)
				button.setAttribute('aria-pressed', state.liked)
				button.querySelector('span').textContent = post.likes + Number(state.liked)
			})
		}
	}

	function renderStories(q) {
		const city = cityFor(q.get('city'))
		const feed = notes.filter(n => !city || city.id === hostFor(n.host).city)
		D.title('Local stories' + (city ? ' in ' + city.name : ''))
		D.view.innerHTML = `<div class="wrap lo-shell">
			<div class="lo-intro">
				<div><div class="eyebrow">Postcards from China</div>
					<h1>Stories from <em>local hosts</em></h1>
					<p>Walk a familiar street, find a favourite snack or ask a local about your plans.</p></div>
				<a href="#hosts${city ? '?city=' + city.id : ''}" class="link">Meet the hosts ${icon('arrow')}</a>
			</div>
			<nav class="lo-tabs" aria-label="Stories by city">
				${[{ id: '', name: 'All stories' }, ...cities].map(c =>
					`<a href="#stories${c.id ? '?city=' + c.id : ''}" ${(city?.id || '') === c.id ? 'aria-current="page"' : ''}>${c.name}</a>`).join('')}
			</nav>
			<div class="lo-stream">${feed.map(n => note(n, true)).join('')}</div>
			<p class="lo-join">Have a city you’d love to share? <a href="#join" class="link">Become a local host ${icon('arrow')}</a></p>
		</div>`
		listenLikes()
	}

	function renderPost(id, q) {
		const post = notes.find(n => n.id === id)
		if (!post) return renderStories(q)
		const host = hostFor(post.host)
		const state = active(post.id)
		const comments = state.comments || []
		const thread = () => `<h2 tabindex="-1">Comments (${post.replies.length + comments.length})</h2>
			${[...post.replies, ...comments].map(([author, text], idx) => `<div class="lo-comment">
				${author === host.name ? avatar(host) : `<span class="lo-initial">${esc(author[0])}</span>`}
				<div><strong>${esc(author)}${author === host.name ? ' · Host' : ''}</strong><p>${esc(text)}</p>
				${idx < post.replies.length || !D.get('user',true) ? '' : `<button data-remove="${idx - post.replies.length}" type="button">Remove</button>`}</div>
			</div>`).join('')}`
		D.title(post.preview ? drafts.find(d => d.id === id).title : post.title)
		D.view.innerHTML = `<div class="wrap lo-shell">
			${crumb([['Local stories', 'stories'], [cityName(host), 'stories?city=' + host.city], [post.place]])}
			<article class="lo-post">
				<div class="lo-feature">${image(post.photo, post.place, true)}${pin(post.place)}</div>
				<div class="lo-copy">
					<div class="lo-credit">${byline(host)}<time>${post.date}</time></div>
					<h1>${post.title}</h1>
					${post.text.map(p => `<p>${p}</p>`).join('')}
					<div class="lo-last">${reactions(post)}
						<a class="link" href="#city/${host.city}">Explore ${cityName(host)} ${icon('arrow')}</a></div>
				</div>
			</article>
			<div class="lo-discuss">
				<section class="lo-comments">
					<div class="lo-thread">${thread()}</div>
					<form>
						<label for="lo-message">${D.get('user',true) ? 'Join the conversation as '+esc(D.firstName()) : 'Sign in to join the conversation'}</label>
						<textarea id="lo-message" name="message" required maxlength="500" rows="3" placeholder="Ask ${host.name} about ${cityName(host)}…"></textarea>
						<button class="btn" type="submit">${D.get('user',true)?'Post comment':'Sign in to post'} ${icon('arrow')}</button>
					</form>
				</section>
				<aside class="lo-call">
					<h2>Spend time with ${host.name}</h2><p>${host.bio}</p>
					<a class="btn" href="#host/${host.id}">Meet ${host.name} ${icon('arrow')}</a>
					<a class="link" href="#enquiry?host=${host.id}">Ask about dates ${icon('arrow')}</a>
				</aside>
			</div>
		</div>`
		listenLikes()
		const form = D.view.querySelector('.lo-comments form')
		const input = form.elements.message
		const draftKey = 'reply:' + id
		input.value = D.get(draftKey, '')
		const discussion = D.view.querySelector('.lo-thread')
		function update() {
			D.set('local:' + post.id, { ...active(post.id), comments })
			discussion.innerHTML = thread()
			D.view.querySelector('.lo-reactions a').outerHTML = `<a href="#post/${post.id}?reply=1" aria-label="Add comment">${icon('chat')} ${post.replies.length + comments.length}</a>`
			discussion.querySelector('h2').focus({ preventScroll: true })
		}
		form.addEventListener('submit', e => {
			e.preventDefault()
			const message = input.value.trim()
			if (!message) {
				input.setCustomValidity('Write a comment first.')
				input.reportValidity()
				return
			}
			if (!D.get('user',true)) {
				D.set(draftKey, message)
				D.go('login')
				return
			}
			D.set(draftKey,'')
			comments.push([D.firstName(), message])
			update()
			form.reset()
			D.toast('Comment added to this preview.')
		})
		input.addEventListener('input', () => input.setCustomValidity(''))
		discussion.addEventListener('click', e => {
			const button = e.target.closest('[data-remove]')
			if (!button) return
			comments.splice(Number(button.dataset.remove), 1)
			update()
			D.toast('Comment removed.')
		})
		D.view.querySelector('.lo-reactions').addEventListener('click', e => {
			if (e.target.closest('a')) {
				e.preventDefault()
				input.focus()
			}
		})
		if (q.get('reply')) requestAnimationFrame(() => input.focus())
	}

	// Creator mode is limited to this host’s local story panel. No account is switched.
	const covers = id => notes.filter(post => post.host === id && !post.preview)
	function publishedStory(draft) {
		const cover = covers(draft.host)[draft.cover]
		return {
			id: draft.id, host: draft.host, preview: true, date: 'Today', likes: 0, replies: [],
			title: esc(draft.title), photo: cover.photo, place: esc(draft.place), text: [esc(draft.text)],
		}
	}
	const drafts = D.get('local:published', []).filter(draft =>
		/^note-[a-z0-9]+$/.test(draft.id) && hostFor(draft.host) && covers(draft.host)[draft.cover])
	notes.unshift(...drafts.map(publishedStory))

	function creatorPanel(host) {
		return `<details class="lo-author">
			<summary>Host preview · Share a story as ${host.name} ${icon('chevron')}</summary>
			<div class="lo-studio">
				<div class="lo-toolbar">
					${byline(host)}
					<button type="button" class="link" data-visitor>Back to visitor view ${icon('close')}</button>
				</div>
				<p>Only this story editor uses ${host.name}’s profile. Your sample posts stay in this tab.</p>
				<div class="lo-manager" aria-live="polite"></div>
				<form>
					<div class="lo-fields">
						<label>Title<input name="title" required maxlength="80" placeholder="A slow Sunday morning"></label>
						<label>Location<input name="place" required maxlength="36" value="${cityName(host)}"></label>
						<label class="lo-full">Story<textarea name="text" required rows="4" maxlength="1500" placeholder="Tell travellers about the day…"></textarea></label>
					</div>
					<fieldset>
						<legend>Choose a sample photo</legend>
						<div class="lo-covers">${covers(host.id).map((n, i) =>
							`<label><input type="radio" name="cover" value="${i}" ${i === 0 ? 'checked' : ''}>${image(n.photo, n.place, true)}<span>${n.place}</span></label>`
						).join('')}</div>
					</fieldset>
					<button class="btn" type="submit">Publish as ${host.name} ${icon('arrow')}</button>
				</form>
			</div>
		</details>`
	}

	function editor(host) {
		const panel = D.view.querySelector('.lo-author')
		const form = panel.querySelector('form')
		const manager = panel.querySelector('.lo-manager')
		const stream = D.view.querySelector('.lo-pair')
		function manage() {
			const mine = notes.filter(n => n.host === host.id && n.preview)
			manager.innerHTML = mine.length ? `<strong>Published in this preview</strong>${mine.map(n =>
				`<div><a class="link" href="#post/${n.id}">${n.title} ${icon('out')}</a><button type="button" data-delete="${n.id}">Delete</button></div>`
			).join('')}` : ''
		}
		function refresh() {
			D.set('local:published', drafts)
			stream.innerHTML = notes.filter(n => n.host === host.id).map(n => note(n)).join('')
			listenLikes()
			manage()
			panel.scrollIntoView({ block: 'start' })
		}
		manage()
		panel.querySelector('[data-visitor]').addEventListener('click', () => {
			panel.open = false
			panel.querySelector('summary').focus({ preventScroll: true })
			stream.scrollIntoView({ block: 'start' })
		})
		form.addEventListener('input', e => e.target.setCustomValidity(''))
		form.addEventListener('submit', e => {
			e.preventDefault()
			const draft = Object.fromEntries(new FormData(form))
			for (const key of ['title', 'place', 'text']) {
				draft[key] = draft[key].trim()
				if (!draft[key]) {
					const field = form.elements.namedItem(key)
					field.setCustomValidity('Please fill out this field.')
					field.reportValidity()
					return
				}
			}
			draft.id = 'note-' + Date.now().toString(36)
			draft.host = host.id
			drafts.unshift(draft)
			notes.unshift(publishedStory(draft))
			form.reset()
			refresh()
			D.toast('Story published in this preview.')
		})
		manager.addEventListener('click', e => {
			const button = e.target.closest('[data-delete]')
			if (!button) return
			const id = button.dataset.delete
			const index = drafts.findIndex(draft => draft.id === id && draft.host === host.id)
			if (index < 0 || !confirm('Delete this sample story and its comments?')) return
			drafts.splice(index, 1)
			notes.splice(notes.findIndex(n => n.id === id), 1)
			D.set('local:' + id, {})
			refresh()
			D.toast('Story deleted.')
		})
	}

	function renderProfile(id, q) {
		const host = hostFor(id)
		if (!host) return renderHosts(q)
		const city = cityName(host)
		const trip = tripFor(host)
		const profile = profiles[id]
		D.title(host.name + ' · Local host in ' + city)
		D.view.innerHTML = `<div class="wrap lo-shell">
			${crumb([['Local hosts', 'hosts'], [city, 'hosts?city=' + host.city], [host.name]])}
			<div class="lo-profile">
				<div class="lo-portrait">${face(id)}${pin(city + ', China')}</div>
				<div class="lo-info">
					<div class="eyebrow">Local host in ${city}</div>
					<h1>Hi, I’m <em>${host.name}</em></h1>
					<p class="lo-bio">${host.bio}</p>
					<ul class="lo-specs">
						<li>${icon('globe')}<span>${host.languages.join(' · ')}</span></li>
						<li>${icon('map')}<span>${profile.tags.join(' · ')}</span></li>
						<li>${icon('shield')}<span>Identity and profile checked by iswink</span></li>
					</ul>
					<div class="lo-actions">
						<a href="#enquiry?host=${id}" class="btn">Ask about my dates ${icon('arrow')}</a>
						<a class="link" href="#city/${host.city}">Explore ${city} ${icon('arrow')}</a>
					</div>
					<small>You can book a host separately. iswink will check my availability and confirm the fee with you.</small>
				</div>
			</div>
			<section>
				<div class="lo-heading">
					<h2>${city} <em>through my eyes</em></h2>
					<a href="#stories" class="link">All local stories ${icon('arrow')}</a>
				</div>
				<div class="lo-stream lo-pair">${notes.filter(n => n.host === id).map(n => note(n)).join('')}</div>
				${creatorPanel(host)}
			</section>
			<section class="lo-trip">
				<a href="#story/${trip.id}" class="lo-photo">${image(trip.photo, trip.title)}</a>
				<div>
					<div class="eyebrow">Traveller story · ${trip.days} days</div>
					<h2>${trip.title}</h2>
					<p>${profile.case}</p>
					<div class="lo-actions"><a class="btn" href="#story/${trip.id}">Read their story ${icon('arrow')}</a>
					<a class="link" href="#trip/${trip.id}">See the itinerary ${icon('arrow')}</a></div>
				</div>
			</section>
			<p class="lo-join">Need an itinerary and a host? <a class="link" href="#full?trip=${trip.id}&host=${id}">Plan a trip with ${host.name} ${icon('arrow')}</a></p>
		</div>`
		listenLikes()
		editor(host)
	}

	function renderJoin() {
		const complete = D.get('local:applied', false)
		D.title('Become a local host')
		D.view.innerHTML = `<div class="wrap lo-shell">
			${crumb([['Local hosts', 'hosts'], ['Become a host']])}
			<div class="lo-apply">
				<div class="lo-pitch">
					<div class="eyebrow">Become a local host</div>
					<h1>Share <em>your city</em></h1>
					<p>Know a corner of China that deserves a closer look? Help visitors discover it in their language.</p>
					<div class="lo-faces">${D.hosts.map(avatar).join('')}</div>
					<h2>How it works</h2>
					<ol>
						<li>Introduce yourself and the experiences you’d like to share.</li>
						<li>The team reviews your application, language skills and identity before approving your profile.</li>
						<li>Once approved, share local stories and respond to requests for your available dates.</li>
					</ol>
				</div>
				${complete ? `<section class="lo-panel">
					<div class="lo-mark">${icon('check')}</div><h2>Application received</h2>
					<p>Next step · Profile review</p>
					<p>This is a simulated application. No details have been sent or stored.</p>
					<div class="lo-actions"><a href="#stories" class="btn">Explore stories ${icon('arrow')}</a>
					<button class="link" type="button" id="lo-reset">Start again</button></div>
				</section>` : `<form class="lo-panel">
					<h2>Host application</h2><p>Preview only. Please use sample details.</p>
					<div class="lo-fields">
						<label>Your name<input name="name" autocomplete="off" placeholder="Alex" required maxlength="64"></label>
						<label>City in China<input name="city" placeholder="Chengdu" required maxlength="60"></label>
						<label class="lo-full">Email<input type="email" name="email" autocomplete="off" required placeholder="alex@example.com" maxlength="140"></label>
						<label class="lo-full">Languages you speak<input name="languages" placeholder="English, Mandarin" required maxlength="140"></label>
						<label class="lo-full">What would you show a visitor?<textarea name="experience" placeholder="Describe a day in your city…" rows="4" required maxlength="1000"></textarea></label>
					</div>
					<button class="btn" type="submit">Submit application ${icon('arrow')}</button>
				</form>`}
			</div>
		</div>`
		function setStatus(value) {
			D.set('local:applied', value)
			renderJoin()
			D.view.querySelector('.lo-panel').scrollIntoView({ block: 'center' })
		}
		if (complete) {
			D.view.querySelector('#lo-reset').addEventListener('click', () => setStatus(false))
			return
		}
		const form = D.view.querySelector('.lo-panel')
		form.addEventListener('input', e => e.target.setCustomValidity(''))
		form.addEventListener('submit', e => {
			e.preventDefault()
			for (const field of form.querySelectorAll('[required]')) {
				if (!field.value.trim()) {
					field.setCustomValidity('Please fill out this field.')
					field.reportValidity()
					return
				}
			}
			setStatus(true)
		})
	}

	D.register(['hosts', 'host', 'stories', 'post', 'join'], (page, id, q) => {
		if (page === 'host') renderProfile(id, q)
		else if (page === 'stories') renderStories(q)
		else if (page === 'post') renderPost(id, q)
		else if (page === 'join') renderJoin()
		else renderHosts(q)
	})
})()
