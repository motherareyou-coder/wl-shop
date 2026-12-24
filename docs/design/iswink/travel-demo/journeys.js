/* Sample journeys for the offline iswink design. */
(() => {
	'use strict'
	const D = window.D
	const media = '../../homepage-concepts/media/'
	const photo = file => media + file + '.webp'
	const cityById = id => D.cities.find(city => city.id === id)
	const tripById = id => D.trips.find(trip => trip.id === id)
	const inCity = id => D.trips.filter(trip => trip.city === id)
	const mainTrip = id => inCity(id).find(trip => cases[trip.id])
	const { icon, esc } = D

	// A city is an entry point to a trip, a useful read and notes by local hosts.
	const cityDetails = {
		chengdu: {
			duration: '3–5 days', rhythm: 'Parks, pandas and tea',
			lead: 'Go early for the pandas. Leave a whole afternoon for bamboo chairs, sunflower seeds and an unhurried pot of tea.',
			image: photo('chengdu-park-teahouse'),
			guide: 'A slower day in Chengdu with three generations',
			takeaway: 'Pair one early outing with a long break. There’s room around a teahouse table for a whole family to take the day at different speeds.',
			notes: [
				['Choose one morning outing', 'With a family of early risers, we’d keep the first part of the day for pandas. Agree on a meeting point before splitting up and choose a shorter path for anyone who wants an easy walk.'],
				['Think about the space between stops', 'Include the ride back to town in the plan. Choose a lunch spot by the afternoon stop, so everyone can settle for a while after the journey.'],
				['Make the teahouse your base', 'Pick a shaded table with a view of the park. Grandparents can stay for a second pot while others head off for a walk. Bring a simple card game for the wait.'],
			],
		},
		beijing: {
			duration: '2–4 days', rhythm: 'Courtyards and quiet lanes',
			lead: 'Walk the imperial axis, then take a turn into a narrow hutong. The pleasure of Beijing lies in the change of scale.',
			image: photo('beijing-hutong-red-lanterns'),
			guide: 'How to leave time for the hutongs in Beijing',
			takeaway: 'Give a big landmark the morning. Choose a single neighbourhood for the afternoon and see what comes into view on foot.',
			notes: [
				['Start with the landmark', 'Pick the one place you would regret missing. Ask your planner to check the day’s admission arrangements before building the rest of the route around it.'],
				['Set a gentle walking loop', 'Choose a simple landmark such as a bridge as both your start and finish. Leave a gap for a noodle stop, and let a side street or a shop window set the pace.'],
				['Follow the public lanes', 'A doorway can frame a wonderful photograph, but it might be the entrance to someone’s home. Stay on public streets and ask before photographing a neighbour or a private courtyard.'],
			],
		},
		dali: {
			duration: '3 days', rhythm: 'Dye workshops and lake light',
			lead: 'Spend a morning with an indigo maker and a late afternoon by Erhai. Let a corner of Yunnan unfold one village at a time.',
			image: photo('yunnan-indigo-tie-dye'),
			guide: 'Making time for an indigo workshop in Dali',
			takeaway: 'An afternoon at a worktable changes the shape of a village day. Plan for the making, the waiting and the surprise of opening the cloth.',
			notes: [
				['Ask what you’ll make', 'Check whether you’d like to tie a simple pattern or spend longer on a stitched design. Discuss the group’s ages and interests with the workshop in advance.'],
				['Leave the rest of the day loose', 'The pauses between dyeing and rinsing can be a chance to talk with the maker. Ask whether you’ll need to collect the piece later and plan your return accordingly.'],
				['Take a little context home', 'Ask the maker about the pattern you chose and how they care for finished pieces. A photograph of the tied cloth beside the finished design can make the memory last.'],
			],
		},
		shanghai: {
			duration: '3 days', rhythm: 'Lane houses and skylines',
			lead: 'Start in a tree-lined lane and walk towards the water. Old brick, art deco details and the river skyline each tell a different story.',
			image: photo('shanghai-wukang-road-lane-house'),
			guide: 'A photographer’s easy walk through Shanghai',
			takeaway: 'Choose a short stretch of streets and walk it twice. New architectural details come into focus on the return.',
			notes: [
				['Give the walk a theme', 'Look for one element, perhaps balconies or the geometry of shopfronts. Try framing the same feature on three streets. It gives even a short route a sense of purpose.'],
				['Make a café your halfway point', 'Take a seat by a window and decide what to revisit. Leave residential entrances clear and ask permission before including people in a close portrait.'],
				['Finish with a wider view', 'Head to the river for a change of scale. Keep the evening flexible so you can wait and watch the skyline change, or head inside if the weather turns.'],
			],
		},
	}

	const itineraries = {
		family: {
			style: 'family', route: 'Chengdu to Chongqing', pace: 'Gentle days',
			intro: 'Meet the pandas, pause for tea and ride the train to a city built around two rivers. Leave room for naps, short walks and different appetites.',
			days: [
				['A soft landing in Chengdu', 'Settle into your hotel and get your bearings on a short neighbourhood walk. Choose a simple supper close by for the first night.'],
				['Pandas early, tea in the shade', 'Spend the morning looking for pandas, then return to town for lunch. Keep the afternoon free or ask a local host to join you at People’s Park.'],
				['A kitchen full of stories', 'Browse a market for familiar and unfamiliar ingredients. Back at the table, try folding dumplings together. The rest of the day is yours.'],
				['By train to Chongqing', 'Take a morning train and settle in before an easy evening on the riverfront. Save the steep streets for another day.'],
				['One last river view', 'Watch the city from a riverside café or fit in a short walk before your onward journey.'],
			],
		},
		imperial: {
			style: 'culture', route: 'Beijing and the Great Wall', pace: 'Mixed pace',
			intro: 'Trace Beijing’s imperial landmarks from the palace to the Great Wall. Spend the time between them in the quiet, lived-in streets of the old city.',
			days: [
				['Old Beijing on foot', 'Settle in and walk a short stretch of the lakeside lanes. Stop for tea before a relaxed first dinner.'],
				['Courtyards of the Forbidden City', 'Follow the central axis through the palace complex. Take a break for lunch before an optional hilltop view.'],
				['A day on the Great Wall', 'Choose a stretch of the wall with your planner based on how much climbing you enjoy. Build in time to pause and return for an easy evening.'],
				['Morning at the Temple of Heaven', 'Wander the park and look closely at the painted details of the buildings before your departure.'],
			],
		},
		indigo: {
			style: 'culture', route: 'Dali and Lake Erhai', pace: 'Unhurried',
			intro: 'Follow the thread from a market stall to a maker’s worktable. Try an indigo pattern of your own and spend the last morning beside the lake.',
			days: [
				['Find your feet in the old town', 'Start in a small café and follow the little lanes to the edge of the old town. Take the evening at your own pace.'],
				['Indigo in a village workshop', 'Meet a textile maker, bind your own design and try the dyeing process. Leave time to unfold your piece and ask about the patterns you saw.'],
				['A lakeside morning', 'Choose a quiet stretch of shoreline and stop for a final bowl of noodles before leaving Dali.'],
			],
		},
		lanes: {
			style: 'walks', route: 'Shanghai', pace: 'Walking days',
			intro: 'Read the story of a city through its buildings. Move from residential lanes to the old waterfront, with space to wander and to photograph.',
			days: [
				['Lane houses and plane trees', 'Take an afternoon walk around Wukang Road, pausing for balconies, copper signs and a café table by a window.'],
				['Two sides of the river', 'Look up at the buildings along the Bund. Cross the water to see the old skyline from a new angle and stay for the evening lights.'],
				['Markets and a final coffee', 'Explore a neighbourhood market and leave time for a favourite café before your onward journey.'],
			],
		},
		taste: {
			style: 'food', route: 'Chengdu', pace: 'Unhurried',
			intro: 'Taste your way into Sichuan cooking, from a breakfast stall and fresh market to a bubbling pot shared around the table.',
			days: [
				['Start with a bowl of noodles', 'Try a local noodle shop, walk to a produce market and let the ingredients lead the conversation.'],
				['From market to kitchen', 'Choose a hands-on class with your planner. Explore the seasoning you tasted yesterday and make a lunch to share.'],
				['A table for hotpot', 'Save space for a leisurely last meal. Ask for a divided pot if your group enjoys different spice levels.'],
			],
		},
		hutongs: {
			style: 'walks', route: 'Beijing', pace: 'Walking days',
			intro: 'Spend two days in the lanes around Beijing’s lakes. Take time for courtyards seen from the street, bowls of noodles and long conversations.',
			days: [
				['Lanes around the lakes', 'Trace a loop through the streets off the lake. Pause by a bridge to watch the afternoon go by.'],
				['Breakfast and courtyards', 'Start early at a local breakfast counter, then look for carved stone details along the public lanes at your own pace.'],
			],
		},
	}

	// Explicit story-to-host assignments. Never attach a host to a generic route card.
	const cases = {
		family: {
			host: 'mei', photo: '../../../../assets/images/iswink/chengdu-tea.webp',
			title: 'One table for three generations', label: 'A family of four', scene: 'Day two in Chengdu',
			intro: 'A six-year-old wanted pandas. Grandpa wanted a day without long walks. A family found a way to make space for both.',
			start: 'We’d written down two more stops after the panda base. Looking at the day on a map, we realised we’d spend most of it getting in and out of a car. Our planner moved the panda visit to the morning and left the afternoon open.',
			moment: 'After lunch, Mei found a table in the shade at People’s Park. Grandpa settled into a bamboo chair with his tea. We took turns walking with the little one, always coming back to the same table.',
			quote: 'The afternoon we left empty became the part we talk about most.',
			end: 'Our next day had just one plan, a cooking session. It left everyone rested for the train to Chongqing.',
		},
		imperial: {
			host: 'jian', photo: photo('beijing-hutong-red-lanterns'),
			title: 'A different side of the capital', label: 'A father and daughter', scene: 'Day one in Beijing',
			intro: 'The palace and the Great Wall were already on the list. The challenge was finding time to sketch the details between them.',
			start: 'My father always takes his sketchbook on holiday. We’d planned four days of sights in Beijing and forgotten to leave a single hour for drawing. Our planner suggested a much shorter first walk.',
			moment: 'Jian met us by the water. Along the lanes he pointed out roof shapes and the carved stones at the foot of doorways. We stayed for ages by a bridge while Dad drew.',
			quote: 'He opened his sketchbook on the flight home. There was our first afternoon.',
			end: 'In the palace the next day, we found ourselves looking down at the thresholds as often as up at the roofs.',
		},
		indigo: {
			host: 'lin', photo: photo('yunnan-indigo-tie-dye'),
			title: 'A little blue to bring home', label: 'Two friends', scene: 'Day two in Dali',
			intro: 'Two friends had a small request for their time in Yunnan. They wanted to try making something together.',
			start: 'We’d collected photographs of blue fabric for months. We asked our planner if we could spend longer in a single village and work with a maker.',
			moment: 'Lin joined us at the workshop. She helped us ask the maker about a tiny repeating shape in a length of cloth. We spent the afternoon tying, dipping and waiting for our own designs to appear.',
			quote: 'We chose the same pattern and went home with two completely different pieces.',
			end: 'The next morning we noticed that little shape again on a bag at a market. It felt like a familiar face.',
		},
		lanes: {
			host: 'chen', photo: photo('shanghai-wukang-road-lane-house'),
			title: 'Following the light along the lanes', label: 'A solo traveller', scene: 'Day one in Shanghai',
			intro: 'An architecture enthusiast had an afternoon in mind with a camera and just a handful of streets.',
			start: 'I’d marked so many buildings that my first day looked like a race across Shanghai. My planner grouped a few favourites into one short walk.',
			moment: 'Chen met me for coffee and we looked over my list. He knew a stretch of road where I could see almost every detail on it. We walked to the corner, then all the way back in different light.',
			quote: 'On the way out I saw the façades. On the way back I saw the balconies.',
			end: 'We saved the river for the evening of the second day. I came home with a whole series of photographs of windows.',
		},
	}

	const link = (href, label, cls = 'link') => `<a class="${cls}" href="#${href}">${label} ${icon('arrow')}</a>`
	const image = (url, text, eager = false) => `<img src="${esc(url)}" alt="${esc(text)}"${eager ? '' : ' loading="lazy"'}>`
	const crumbs = (...items) => `<nav class="j-crumbs" aria-label="Breadcrumb">
		<a href="#home">Home</a>${items.map(([label,path]) => `<span aria-hidden="true">/</span>${path ? `<a href="#${path}">${label}</a>` : `<span aria-current="page">${label}</span>`}`).join('')}
	</nav>`
	const top = (heading, more = '') => `<div class="j-top"><h2 class="j-heading">${heading}</h2>${more}</div>`
	const plan = (city = '', trip = '') => `<section class="j-plan j-space"><div>
		<h2 class="j-heading">${city ? `Your own time in <em>${city.name}</em>` : 'Where would <em>you</em> start?'}</h2>
		<p>Tell us who’s coming, what you enjoy and how fast you’d like to go.</p>
		</div>${link('custom' + (trip ? '?trip=' + trip : city ? '?city=' + city.id : ''),'Plan my trip','btn')}
	</section>`
	const cardGrid = (items, render) => `<div class="j-card-grid ${items.length === 2 || items.length === 4 ? 'j-pair' : items.length === 1 ? 'j-single' : ''}">${items.map(render).join('')}</div>`
	const tripCard = trip => `<a href="#trip/${trip.id}" class="j-card">
		<div class="j-visual">${image(trip.photo, '')}<span class="j-stamp">${icon('clock')} ${trip.days} days</span></div>
		<div class="j-card-text">
			<div class="j-label">${cityById(trip.city).name} · ${styles[itineraries[trip.id].style]}</div>
			<h3 class="j-subhead">${trip.title}</h3>
			<p>${trip.desc}</p>
			<span class="j-route">View itinerary ${icon('arrow')}</span>
		</div>
	</a>`
	const cityGuide = city => `<a href="#guide/${city.id}" class="j-card">
		<div class="j-visual">${image(cityDetails[city.id].image, '')}</div>
		<div class="j-card-text"><div class="j-label">${city.name} · Travel guide</div>
			<h3 class="j-subhead">${cityDetails[city.id].guide}</h3>
			<span class="j-route">Read the guide ${icon('arrow')}</span>
		</div>
	</a>`
	const storyTeaser = trip => {
		const item = cases[trip.id]
		return `<section class="j-feature j-space">
			<div class="j-visual">${image(item.photo, item.scene)}</div>
			<div><div class="j-label">Traveller story · ${item.label}</div>
				<h2 class="j-heading">${item.title}</h2><p>${item.intro}</p>${link('story/' + trip.id, 'Read the story')}
			</div>
		</section>`
	}

	function destinations() {
		D.title('Destinations in China')
		return `${crumbs(['Destinations'])}
			<div class="j-top"><div>
				<h1 class="j-title">Where will you <em>go first?</em></h1>
				<p class="j-lead">Choose a city to explore trip ideas, local stories and travel guides.</p>
			</div>${link('trips','See all trips')}</div>
			<div class="j-city-grid">
			${D.cities.map(city => `<a class="j-city" href="#city/${city.id}">
				<div class="j-visual">${image(city.photo, '', true)}</div>
				<div><span class="j-label">${cityDetails[city.id].duration}</span>
					<h2 class="j-heading">${city.name}</h2>
					<p>${cityDetails[city.id].rhythm}</p>
				</div><span class="j-round">${icon('arrow')}</span>
			</a>`).join('')}
			</div>${plan()}`
	}

	function destination(city) {
		const info = cityDetails[city.id]
		D.title('Trips to ' + city.name)
		return `${crumbs(['Destinations','destinations'], [city.name])}
			<section class="j-city-hero">
				<div class="j-visual">${image(city.photo,city.name,true)}</div>
				<div>
					<div class="j-label">Suggested stay · ${info.duration}</div>
					<h1 class="j-title">${city.name}</h1><p class="j-lead">${info.lead}</p>
					<div class="j-actions">${link('trips?city=' + city.id, 'Explore trip ideas','btn light')}
					${link('custom?city=' + city.id, 'Plan my visit','link')}</div>
				</div>
			</section>
			<section class="j-space">${top('Ways to explore <em>'+city.name+'</em>',link('trips','All trip ideas'))}
				${cardGrid(inCity(city.id),tripCard)}
			</section>
			<section class="j-feature j-space">
				<div class="j-visual">${image(info.image,city.name)}</div>
				<div><div class="j-label">Before you go</div><h2 class="j-heading">${info.guide}</h2>
					<p>${info.takeaway}</p>${link('guide/' + city.id, 'Read the guide')}
				</div>
			</section>
			<section class="j-plan j-space">
				<div><h2 class="j-heading">See it through <em>local eyes</em></h2><p>Everyday moments from people who call ${city.name} home.</p></div>
				${link('stories?city=' + city.id, 'Local stories','btn')}
			</section>`
	}

	const styles = { family:'Family', culture:'Culture & craft', walks:'City walks', food:'Food' }
	const lengths = {short:'2–3 days', long:'4–5 days'}
	const select = (field, label, all, values, selected) => `<label><span>${label}</span>
		<select name="${field}"><option value="">${all}</option>${Object.entries(values).map(([id,title]) => `<option value="${id}"${selected===id ? ' selected' : ''}>${title}</option>`).join('')}</select>
	</label>`
	function trips(q) {
		const city = cityById(q.get('city'))
		const style = q.get('style')
		const length = q.get('length')
		const available = D.trips.filter(trip =>
			(!city || city.id === trip.city) &&
			(!Object.hasOwn(styles,style) || itineraries[trip.id].style === style) &&
			(!Object.hasOwn(lengths,length) || (length === 'short' ? trip.days <= 3 : trip.days > 3))
		)
		D.title(city ? city.name + ' trip ideas' : 'Trip ideas in China')
		return `${crumbs(['Trip ideas'])}
			<div class="j-top"><div>
				<h1 class="j-title">Trip ideas in <em>${city ? city.name : 'China'}</em></h1>
				<p>Choose a starting point. Every itinerary can be shaped around your plans.</p>
			</div>${link('custom'+(city ? '?city='+city.id : ''), 'Plan my own trip')}</div>
			<form class="j-filters">
				${select('city','Destination','All destinations',Object.fromEntries(D.cities.map(c=>[c.id,c.name])),city?.id)}
				${select('length','Duration','Any length',lengths,length)}
				${select('style','Travel style','All styles',styles,style)}
				<button class="btn" type="submit">${icon('search')} Find trips</button>
			</form>
			<div class="j-count"><span aria-live="polite">${available.length} trip${available.length===1 ? '' : 's'}</span>
			${q.toString() ? '<a href="#trips" class="link">Clear filters</a>' : ''}</div>
			${available.length ? cardGrid(available,tripCard) : `<div class="j-empty">
				<h2 class="j-heading">No trips match these filters</h2>
				<p>Try another length or style. We can also put together something for you.</p>
				<div class="j-actions">${link('trips','Show all trips','btn outline') }
				${link('custom'+(city ? '?city='+city.id : ''), 'Request a custom trip')}</div>
			</div>`}
			${available.length ? plan(city) : ''}`
	}

	D.routeDays = Object.fromEntries(Object.entries(itineraries).map(([slug,route])=>[slug, route.days.map(([title])=>title)]))
	function tripDetail(trip) {
		const route = itineraries[trip.id]
		const accent = {family:'with kids', imperial:'palace gates', indigo:'indigo', lanes:'lane by lane', taste:'Chengdu', hutongs:'the hutongs'}[trip.id]
		const heading = esc(trip.title).replace(accent, '<em>' + accent + '</em>')
		const city = cityById(trip.city)
		const story = cases[trip.id]
		D.title(trip.title)
		return `${crumbs(['Trip ideas','trips'], [city.name,'trips?city=' + city.id], [trip.days + '-day itinerary'])}
			<section class="j-detail">
				<div class="j-visual">${image(trip.photo,route.route,true)}
					<span class="j-stamp">${icon('pin')} ${route.route}</span>
				</div>
				<div>
					<div class="j-label">${styles[route.style]} · Private itinerary</div>
					<h1 class="j-title">${heading}</h1>
					<div class="j-facts"><span>${icon('calendar')} ${trip.days} days</span><span>${icon('clock')} ${route.pace}</span></div>
					<p class="j-lead">${route.intro}</p>
					<div class="j-actions">${link('custom?trip=' + trip.id, 'Customise this trip', 'btn')}
					${story ? link('story/' + trip.id, 'Read the story') : link('city/' + city.id,'Explore '+city.name)}</div>
				</div>
			</section>
			<section class="j-details j-space">
				<div>
					<div class="j-intro"><h2 class="j-heading">Day by <em>day</em></h2>
					<p>Choose a day for the details. You can swap a stop, add a night or slow things down.</p></div>
					<div class="j-days">
					${route.days.map(([title,body],i) => `<details${i===0?' open':''}><summary>
						<span>Day ${i+1}</span><strong>${title}</strong>${icon('plus')}
					</summary><p>${body}</p></details>`).join('')}
					</div>
				</div>
				<aside class="j-box">
					<div class="j-label">${icon('shield')} Before you book</div>
					<h2 class="j-subhead">What will it cost?</h2>
					<p>A licensed travel agency will quote for your dates, group size, stays and transport. Review what’s included, insurance and the contract before paying the agency directly.</p>
					<p>Want company for part of the trip? iswink checks your host’s identity and arranges the service separately.</p>
					${link('full?trip=' + trip.id, 'Plan a trip with a host')}
				</aside>
			</section>
			${story ? storyTeaser(trip) : ''}
			<section class="j-space">
				${top('More in <em>'+city.name+'</em>',link('city/'+city.id,'Explore '+city.name))}
				<div class="j-card-grid j-pair">
				${cityGuide(city)}
				${inCity(city.id).filter(t=>t.id!==trip.id).map(tripCard).join('') ||
					`<a class="j-card" href="#stories?city=${city.id}">
						<div class="j-visual">${image(city.photo,'')}</div>
						<div class="j-card-text"><div class="j-label">Local stories</div>
						<h3 class="j-subhead">Everyday moments in ${city.name}</h3>
						<span class="j-route">Explore local stories ${icon('arrow')}</span></div>
					</a>`}
				</div>
			</section>`
	}

	function storyPage(trip) {
		const item = cases[trip.id]
		const host = D.hosts.find(h=>h.id===item.host)
		const city = cityById(trip.city)
		D.title(item.title)
		return `${crumbs(['Trip ideas','trips'], [city.name+' itinerary','trip/'+trip.id], ['Traveller story'])}
			<article>
				<div class="j-article-top">
					<div class="j-label">Traveller story · ${item.label}</div>
					<h1 class="j-title">${item.title}</h1><p class="j-lead">${item.intro}</p>
				</div>
				<div class="j-visual j-cover">${image(item.photo, item.scene, true)}</div>
				<div class="j-reading">
					<div>
						<h2 class="j-subhead">What we asked for</h2><p>${item.start}</p>
						<h2 class="j-subhead">${item.scene}</h2><p>${item.moment}</p>
						<blockquote>“${item.quote}”</blockquote><p>${item.end}</p>
					</div>
					<aside class="j-box">
						<div class="j-label">The host on this trip</div>
						<a class="j-host" href="#host/${host.id}"><span class="j-face">${D.face(host.id)}</span>
							<span><strong class="j-subhead">${host.name}</strong><span>${city.name}</span></span></a>
						<p>${host.tag}</p>${link('host/'+host.id, 'Meet '+host.name,'btn')}
						${link('stories?city='+city.id,'More local stories')}
					</aside>
				</div>
			</article>
			<section class="j-feature j-space">
				<div class="j-visual">${image(trip.photo, '')}</div>
				<div><div class="j-label">The itinerary · ${trip.days} days</div><h2 class="j-heading">${trip.title}</h2>
					<p>${trip.desc}</p><div class="j-actions">${link('trip/'+trip.id,'View itinerary','btn')}
					${link('custom?trip='+trip.id,'Plan a similar trip')}</div>
				</div>
			</section>`
	}

	function guides(q) {
		const selected = cityById(q.get('city'))
		D.title('China travel guides')
		return `${crumbs(['Travel guides'])}
			<div class="j-top"><div><h1 class="j-title">China travel <em>guides</em></h1>
				<p>Small decisions that make a day in a new city feel your own.</p></div>${link('destinations','All destinations')}</div>
			<nav class="j-chips" aria-label="Filter guides by city">
				<a href="#guides" ${!selected?'aria-current="page"':''}>All cities</a>
				${D.cities.map(city=>`<a href="#guides?city=${city.id}" ${city.id===selected?.id?'aria-current="page"':''}>${city.name}</a>`).join('')}
			</nav>
			${cardGrid(selected?[selected]:D.cities,cityGuide)}
			${plan(selected)}`
	}

	function guidePage(city) {
		const info = cityDetails[city.id]
		const trip = mainTrip(city.id)
		D.title(info.guide)
		return `${crumbs(['Travel guides','guides'], [city.name])}
			<article>
				<div class="j-article-top">
					<div class="j-label">Travel guide · ${city.name}</div>
					<h1 class="j-title">${info.guide}</h1>
					<p class="j-lead">${info.takeaway}</p>
				</div>
				<div class="j-visual j-cover">${image(info.image,city.name,true)}</div>
				<div class="j-reading">
					<div>${info.notes.map(([title,body])=>`<h2 class="j-subhead">${title}</h2><p>${body}</p>`).join('')}</div>
					<aside class="j-box"><div class="j-label">Around ${city.name}</div>
						<h2 class="j-subhead">What else fits your day?</h2>
						<p>Explore more stops or see where people who live in ${city.name} like to go.</p>
						${link('city/'+city.id, 'Explore '+city.name, 'btn outline')}
						${link('stories?city='+city.id,'Local stories')}
					</aside>
				</div>
			</article>
			<section class="j-space">${top('A trip to <em>'+city.name+'</em>',link('trips?city='+city.id, 'See trip ideas'))}
				${cardGrid([trip],tripCard)}
			</section>`
	}

	D.register(['destinations','city','trips','trip','story','guides','guide'], (page, id, q) => {
		const city = cityById(id)
		const trip = tripById(id)
		let content
		if (page === 'city' && city) content = destination(city)
		else if (page === 'city' || page === 'destinations') content = destinations()
		else if (page === 'guide' && city) content = guidePage(city)
		else if (page === 'guide' || page === 'guides') content = guides(q)
		else if (page === 'story' && trip) content = storyPage(cases[trip.id] ? trip : mainTrip(trip.city))
		else if (page === 'trip' && trip) content = tripDetail(trip)
		else content = trips(q)
		D.view.innerHTML = `<div class="wrap j-page">${content}</div>`
		D.view.querySelector('.j-filters')?.addEventListener('submit', event => {
			event.preventDefault()
			const params = new URLSearchParams()
			for (const [field,value] of new FormData(event.currentTarget)) {
				if (value) params.set(field,value)
			}
			D.go(params.size ? 'trips?' + params.toString() : 'trips')
		})
	})
})()
