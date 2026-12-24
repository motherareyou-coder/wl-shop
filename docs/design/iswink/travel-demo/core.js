// Static review only. All data is fictional and stays inside this tab.
(() => {
	const media = name => '../../homepage-concepts/media/' + name + '.webp'
	const cities = [
		['chengdu', 'Chengdu', 'chengdu-panda-cubs', 'Pandas & teahouses'],
		['beijing', 'Beijing', 'beijing-temple-of-heaven', 'Palaces & hutongs'],
		['dali', 'Dali', 'yunnan-indigo-tie-dye', 'Village walks & crafts'],
		['shanghai', 'Shanghai', 'shanghai-lujiazui-skyline-dusk', 'City walks & skylines'],
	].map(([id,name,image,tag])=>({id,name,photo:media(image),tag}))
	const hosts = [
		['mei','Mei','chengdu','Family days & teahouses',[], 'I like to take families on easy walks, with a shady table and a pot of tea never too far away.'],
		['jian','Jian','beijing','History & photography',[], 'I follow the morning light through Beijing’s hutongs, stopping for breakfast and stories from the neighbourhood.'],
		['lin','Lin','dali','Village walks & crafts',['French'], 'Let’s spend a morning in an indigo workshop and see how the cloth changes as it dries in the sun.'],
		['chen','Chen','shanghai','Business visits & city walks',['Japanese'], 'Between meetings I’ll show you the lanes, coffee windows and buildings that make Shanghai feel like home.'],
	].map(([id,name,city,tag,extra,bio])=>({id,name,city,tag,languages:['English',...extra,'Mandarin'],bio}))
	const trips = [
		['family','Chengdu to Chongqing with kids','chengdu',5,'chengdu-panda-cubs','Family','See the pandas early, take the afternoon off for tea and ride the train to Chongqing.'],
		['imperial','Beijing beyond the palace gates','beijing',4,'beijing-great-wall-mountains','First visit','Follow the old imperial axis, walk the Great Wall and find a favourite hutong breakfast.'],
		['indigo','Dali in indigo','dali',3,'yunnan-indigo-tie-dye','Slow travel','Try your hand at tie-dye, visit a village market and leave time for the lakeshore.'],
		['lanes','Shanghai, lane by lane','shanghai',3,'shanghai-wukang-road-lane-house','City walks','Start under the plane trees of Wukang Road and watch the lights come on along the Bund.'],
		['taste','A taste of Chengdu','chengdu',3,'chengdu-park-teahouse','Food & culture','Follow a trail of local snacks from the morning market to a quiet park teahouse.'],
		['hutongs','A weekend in the hutongs','beijing',2,'beijing-hutong-red-lanterns','City walks','Get to know old Beijing through its alleyways, courtyards and neighbourhood shops.'],
	].map(([id,title,city,days,image,tag,desc])=>({id,title,city,days,photo:media(image),tag,desc,host:hosts.find(h=>h.city===city).id}))
	const paths = {
		arrow:'M3 12h17m-7-7 7 7-7 7',out:'M5 19 19 5M5 5h14v14',left:'M21 12H4m7-7-7 7 7 7',chevron:'m6 9 6 6 6-6',
		pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
		heart:'M12 21 4 13C-2 6 6-1 12 6 18-1 26 6 20 13Z',
		chat:'M8 19 3 22l1-6a9 9 0 1 1 4 3ZM8 11h.1m4 0h.1m4 0h.1',check:'m4 12 5 5L20 6',
		clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
		globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
		people:'M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-2a7 7 0 1 1 14 0v2M16 3q7 4 0 8m2 3q4 1 4 7',
		person:'M17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0M3 22c0-11 18-11 18 0',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
		close:'M5 5l14 14M5 19 19 5',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
		calendar:'M4 5h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM8 3v4m8-4v4M3 10h18',
		shield:'M12 2q5 3 9 3v6q0 7-9 11-9-4-9-11V5q4 0 9-3Zm-4 10 3 3 5-6',
		map:'m2 5 6-2.5 8 3L22 3v16l-6 2.5-8-3L2 21Zm6-2.5v16m8-13v16',plus:'M4 12h16M12 4v16',
		minus:'M4 12h16',filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4ZM13 14v6h4v-6Z',
		share:'M12 16V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2',menu:'M3 5h18M3 12h18M3 19h18'
	}
	const handlers = new Map()
	const cache = new Map()
	let timer
	const view = document.querySelector('#view')
	const D = window.D = {
		view,cities,hosts,trips,
		esc: value=>String(value ?? '').replace(/[&<>"']/g, x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),
		icon: name=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="d-icon"><path d="${paths[name]||paths.arrow}"/></svg>`,
		face: id=>`<span class="d-face face-${D.esc(id)}" aria-hidden="true"></span>`,
		register(names, render) { for(const name of names) handlers.set(name,render) },
		handler(name) { return handlers.get(name) },
		firstName() { return D.get('profile',{}).name?.trim().split(/\s+/)[0] || 'Alex' },
		title(name) { document.title = name+' | iswink' },
		go(target) { location.hash=target },
		toast(text) {
			const el=document.querySelector('#toast')
			el.textContent=text
			el.classList.add('visible')
			clearTimeout(timer)
			timer=setTimeout(()=>el.classList.remove('visible'),3100)
		},
		get(key,fallback) {
			try {return JSON.parse(cache.get(key) ?? sessionStorage.getItem('iw-preview:'+key)) ?? fallback}
			catch {return fallback}
		},
		set(key,value) {
			const data=JSON.stringify(value)
			cache.set(key,data)
			try {sessionStorage.setItem('iw-preview:'+key,data)} catch {}
		},
	}
})()
