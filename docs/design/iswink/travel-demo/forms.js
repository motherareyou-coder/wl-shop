(() => {
	const {view, esc, icon, title, face, get, set} = D
	const field=(label,key,value='',attrs='',type='text')=>`<label class="f-field"><span>${label}</span><input type="${type}" name="${key}" value="${esc(value)}" ${attrs} maxlength="120"></label>`
	const notify='This is a design preview. Use sample details. Nothing will be sent or charged.'
	const person=()=>get('user',true)?get('profile',{name:'Alex Morgan',email:'alex@example.com'}):{}
	const day=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
	const selected=(a,b)=>a===b?'selected':''
	const people=val=>`<div class="f-field"><label for="f-count">Travellers</label><div class="f-count"><button type="button" aria-label="Remove traveller">${icon('minus')}</button><input id="f-count" type="number" name="people" value="${esc(val)}" required min="1" max="99"><button type="button" aria-label="Add traveller">${icon('plus')}</button></div></div>`
	const options=(list,val)=>list.map(x=>`<option ${selected(x,val)}>${esc(x)}</option>`).join('')
	const values=form=>Object.fromEntries(new FormData(form))
	function remember(form,key){
		const save=()=>set(key,values(form))
		form.addEventListener('input',save)
		form.addEventListener('change',save)
	}
	function send(data,key){
		for(const name of ['city','name','email','notes'])data[name]=(data[name]||'').trim()
		data.people=Number(data.people||1)
		for(const key of ['end','host','trip','date'])data[key] ||= ''
		data.language ||= 'English'
		set(key,null)
		D.submitRequest(data)
	}
	D.quickForm=()=>{
		const d=get('shortForm',{})||{}
		return `<form class="iw-panel contact" id="quick-contact">
			<h3 class="iw-title">Get a private itinerary</h3><p>Only your name and email are required.</p>
			<div class="fields">
			${field('Name *','name',d.name,'placeholder="Your name" required pattern=".*\\S.*"')}
			${field('Email *','email',d.email,'placeholder="Email address" required','email')}
			${field('Destination','city',d.city,'placeholder="e.g. Beijing, Guilin"')}
			${field('Travellers','people',d.people,'min="1" max="99" placeholder="Group size"','number')}
			<label class="wide f-field">Preferences<textarea name="notes" rows="3" maxlength="1500" placeholder="When would you like to go? Any interests or a local host in mind?">${esc(d.notes)}</textarea></label>
			</div><button class="iw-action">Send my enquiry ${icon('arrow')}</button><small>${notify} <a href="#privacy">Privacy</a></small>
		</form>`
	}
	D.bindQuick=()=>{
		const form=view.querySelector('#quick-contact')
		remember(form,'shortForm')
		form.onsubmit=e=>{
			e.preventDefault()
			send({...values(form),type:'trip'},'shortForm')
		}
	}
	const modes={
		custom:['trip','Private trip','Plan your','private trip','Tell us the places you have in mind and the pace you enjoy. A planner will shape the route around you.'],
		full:['full','Trip & host','A trip with a','local host','Share your travel plans once. Choose a host for the days you want company, or leave the match to us.'],
		enquiry:['solo','Host only','Spend a day','with a local','Already have a trip planned? Just tell us where and when you’d like some company.']
	}
	function enquire(page,id,q){
		const [type,label,first,last,intro]=modes[page]
		title(label+' enquiry')
		const source=D.trips.find(t=>t.id===q.get('trip'))
		const trip=type!=='solo'?source:null
		const host=D.hosts.find(h=>h.id===q.get('host'))
		const city=D.cities.find(c=>c.id===(host?.city||source?.city||q.get('city')))
		const key='enquiry-'+(source?.id||'')+'-'+(city?.id||'')+'-'+(host?.id||'')
		const d={...person(),city:city?.name||q.get('city')||'',people:2,host:host?.id||'',...get(key,{})}
		const active=D.hosts.find(h=>h.id===d.host)
		const bg=trip?.photo||city?.photo||'../../homepage-concepts/media/'+(type==='solo'?'chengdu-tea':type==='full'?'chengdu-park-teahouse':'guilin-li-river-bend')+'.webp'
		const hasHost=type!=='trip'
		const suffix=q.toString()?'?'+q.toString():''
		const choice=(key,text)=>`<label><input type="checkbox" name="${key}" ${d[key]?'checked':''}><span>${text}</span></label>`
		const dates=type==='solo'?['First day','Last day']:['Start date','End date']
		const langList=[...new Set(D.hosts.flatMap(h=>h.languages))]
		view.innerHTML=`<div class="wrap f-page">
		<div class="f-lead">
			<div class="eyebrow">China · ${label}</div>
			<h1>${first} <em>${type==='solo'&&active?'with '+active.name:last}</em></h1>
			<p>${intro}</p>
			<figure><img src="${bg}" alt="">${trip?`<a href="#trip/${trip.id}"><small>${trip.days} days · Your starting point</small>${trip.title} ${icon('out')}</a>`:''}</figure>
			<div class="f-trust">${icon('shield')}<div><h3>Who looks after you?</h3>
			${type==='solo'?'':'<p>Your licensed travel agency arranges the trip, contract and insurance. Pay the agency directly.</p>'}
			${hasHost?'<p>iswink checks each host’s identity, confirms availability and manages your host service.</p>':''}
			<a class="link" href="#about">How it works ${icon('arrow')}</a></div></div>
		</div>
		<div class="f-card">
			<div class="f-modes">${Object.entries(modes).map(([p,m])=>`<a href="#${p+suffix}" ${p===page?'aria-current="page"':''}>${m[1]}</a>`).join('')}</div>
			<form id="planner">
			<div class="f-main">
			<h2>${type==='solo'?'When do you need a host?':'Your travel plans'}</h2>
			<div class="f-grid">
				${field(type==='solo'?'City *':'Destination *','city',d.city,'required pattern=".*\\S.*" list="city-list" placeholder="City or region"')}
				<datalist id="city-list">${options(D.cities.map(c=>c.name))}</datalist>
				${people(d.people)}
				${field(dates[0]+' *','date',d.date,`required min="${day()}"`,'date')}
				${field(dates[1]+' (optional)','end',d.end,`min="${day()}"`,'date')}
			</div>
			${type==='solo'?`<label class="f-toggle"><input type="checkbox" name="own" ${d.own||!d.city||!d.date?'checked':''}>I already have an itinerary</label>`:`<div class="f-pref">${choice('slow','Easy pace')}${choice('family','Family time')}${choice('culture','Local culture')}${choice('food','Food & markets')}</div>`}
			${hasHost?`<div class="f-grid f-hostpick"><label class="f-field">Preferred host<select name="host"><option value="">Match me with a host</option>${D.hosts.map(h=>`<option value="${h.id}" ${selected(h.id,d.host)}>${h.name} · ${D.cities.find(c=>c.id===h.city).name}</option>`).join('')}</select></label>
				<label class="f-field">Language<select name="language">${options([...langList,'Other'],d.language)}</select></label></div><div id="host-note"></div>`
				:`<a class="f-option" href="#full${suffix}">${icon('people')} Include a local host ${icon('plus')}</a>`}
			<label class="f-field f-notes">${type==='solo'?'Time of day & plans':'What matters most to you?'}<textarea name="notes" maxlength="1500" rows="3" placeholder="${type==='solo'?'Share your plan, meeting point or any accessibility needs.':'Your budget, places to visit or changes to the itinerary…'}">${esc(d.notes)}</textarea></label>
			<h2>How can we reach you?</h2>
			<div class="f-grid">${field('Name *','name',d.name,'required pattern=".*\\S.*" placeholder="Your name"')+field('Email *','email',d.email,'required placeholder="you@example.com"','email')}</div>
			<button class="btn">Review request ${icon('arrow')}</button><small>${notify}</small></div>
			<div class="f-recap" hidden></div>
			</form>
		</div></div>`
		const form=view.querySelector('#planner'), main=form.querySelector('.f-main'), review=form.querySelector('.f-recap')
		const el=form.elements
		function save(){
			const data=values(form)
			set(key,{...get(key,{}),...data,...Object.fromEntries(Array.from(form.querySelectorAll('[type=checkbox]')).map(cb=>[cb.name,cb.checked]))})
		}
		form.oninput=save
		form.onchange=save
		form.querySelectorAll('.f-count button').forEach((b,i)=>b.onclick=()=>{
			el.people.value=Math.max(1,Math.min(99,+el.people.value+(i?1:-1)))
			save()
		})
		function updateEnd(){
			el.end.min=el.date.value||day()
			if(el.end.value&&el.end.value<el.end.min)el.end.value=''
			save()
		}
		el.end.min=el.date.value||day()
		el.date.onchange=updateEnd
		if(hasHost){
			function syncHostOptions(){
				if(type!=='full')return
				const dest=el.city.value.trim().toLowerCase()
				for(const option of el.host.options){
					const host=D.hosts.find(h=>h.id===option.value)
					option.disabled=Boolean(host && dest && !dest.includes(host.city))
					if(option.disabled && option.selected)el.host.value=''
				}
			}
			syncHostOptions()
			function hostNote(){
				const h=D.hosts.find(h=>h.id===el.host.value)
				if(type==='solo')view.querySelector('h1 em').textContent=h?'with '+h.name:last
				const mismatch=h&&!h.languages.includes(el.language.value)
				view.querySelector('#host-note').innerHTML=h?`<div class="f-match"><a href="#host/${h.id}">${face(h.id)}</a><div><b>${h.name} · ${h.languages.join(', ')}</b><p>${mismatch?'This language isn’t listed. Choose another language or request a match.':'We’ll check availability before confirming.'}</p></div></div>`:''
				el.language.setCustomValidity(mismatch?'Choose a language your preferred host speaks, or request a match.':'')
			}
			hostNote()
			el.host.onchange=()=>{
				const h=D.hosts.find(h=>h.id===el.host.value)
				if(h&&(type==='solo'||!el.city.value))el.city.value=D.cities.find(c=>c.id===h.city).name
				if(h&&!h.languages.includes(el.language.value))el.language.value='English'
				hostNote()
			}
			el.language.onchange=hostNote
			el.city.oninput=()=>{
				const h=D.hosts.find(h=>h.id===el.host.value)
				if(type==='solo'&&h&&el.city.value.trim().toLowerCase()!==h.city)el.host.value=''
				syncHostOptions()
				hostNote()
			}
		}
		form.onsubmit=e=>{
			e.preventDefault()
			const data=values(form)
			const h=D.hosts.find(h=>h.id===data.host)
			const preferences=[['slow','Easy pace'],['family','Family time'],['culture','Local culture'],['food','Food & markets'],['own','I already have an itinerary']].filter(([k])=>data[k]).map(x=>x[1])
			const changed=trip && ((data.end && (+new Date(data.end)-new Date(data.date))/86400000+1!==trip.days) || data.city.trim().toLowerCase()!==trip.city)
			const notes=[changed?'Adapted from '+trip.title:'',...preferences,data.notes.trim()].filter(Boolean).join(' · ')
			const items=[['Service',label],['Starting route',trip?.title],['Destination',data.city],['When',[data.date,data.end].filter(Boolean).join(' – ')],['Travellers',data.people],['Host preference',hasHost?(h?h.name+' · Availability pending':'Please match me'):''],['Language',data.language],['Notes',notes],['Contact',data.name+' · '+data.email]]
			main.hidden=true
			review.hidden=false
			review.innerHTML=`<h2>Check your request</h2><dl>${items.filter(pair=>pair[1]).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><p>This is an enquiry. Nothing is reserved and no payment is due.</p>
			<button type="button" class="btn">Send request ${icon('arrow')}</button><small>${notify}</small><button class="link" type="button">${icon('left')} Edit details</button>`
			form.scrollIntoView({block:'start'})
			const submit=review.querySelector('.btn')
			if(type==='solo' && !get('user',true))submit.textContent='Sign in to send request'
			submit.focus({preventScroll:true})
			submit.onclick=()=>{
				submit.disabled=true
				if(type==='solo' && !get('user',true)){
					save()
					D.go('login')
					return
				}
				send({...data,notes,type,trip:changed?'':trip?.id||''},key)
			}
			review.querySelector('.link').onclick=()=>{
				main.hidden=false
				review.hidden=true
				el.city.focus({preventScroll:true})
				form.scrollIntoView({block:'start'})
			}
		}
	}
	D.register(Object.keys(modes),enquire)

	const support={
		about:['How it works','One trip, two types of support. Choose the services you need.',['Your private itinerary','Start with a route or a blank page. Your planner can adjust stops, travel times and activities to suit the people going with you.','custom','Request a plan'],['Your travel agency','Review the licensed agency’s details, itemised quotation, contract, insurance and cancellation terms before paying the agency directly.','trips','Browse trip ideas'],['Your local host','iswink checks each host’s identity and reviews their profile. Pick someone you like or ask for a match. We’ll check availability and confirm the cost separately.','hosts','Meet the hosts'],['If something changes','Contact the agency about travel arrangements. For host changes, service problems or a complaint about the agency, contact iswink. We review complaints and assess compensation under the applicable terms.','contact','Get support']],
		help:['Help centre','What would you like to do?',['I’m still exploring','Get a feel for destinations, journey lengths and the kinds of days you could plan.','destinations','Explore destinations'],['I’ve already booked my trip','Choose a host for an afternoon, a day or a few dates. You can send a host request without booking travel.','enquiry','Request a host'],['I want to change a proposal','Open your proposal to review it or add a local host. Contact us for help with any other changes.','travel?tab=proposals','Review proposals'],['I need help with an order','Open your order to send feedback about a service, or contact us with your booking reference.','contact','Report a problem']],
		privacy:['Privacy in this preview','Use made-up details while exploring the design.',['Where your information goes','Requests, edits, likes and sample bookings are saved temporarily in this browser tab. This prototype sends no form data to iswink, hosts or travel agencies.'],['Clear your details','Use Reset demo at the foot of any page to remove the saved preview data. Do not enter sensitive or real payment details.']],
		terms:['Preview terms','This interactive example is for reviewing the page design.',['Example content','People, travel stories, fees, dates, contracts and service confirmations are illustrative. This preview cannot reserve a trip or make a payment.'],['Travel and host services','An actual trip would be arranged under a contract with the travel agency. Local host arrangements would be managed by iswink. Specific cancellation, insurance and support terms would be stated before confirmation.','about','View service guide']],
		shop:['Shop orders','There are no shop orders in this travel preview.',['Looking for a trip?','Your travel requests, host services and proposals are in My travel.','travel','Open my travel']]
	}
	D.register(Object.keys(support),page=>{
		const [name,desc,...items]=support[page]
		title(name)
		view.innerHTML=`<div class="wrap f-page f-info"><div class="f-lead"><div class="eyebrow">iswink · Support</div><h1>${name}</h1><p>${desc}</p><figure><img alt="" src="../../homepage-concepts/media/guilin-karst-cliffs-li-river.webp"></figure></div><div class="f-list">${items.map(([item,body,path,link])=>`<article><h2>${item}</h2><p>${body}</p>${path?`<a class="link" href="#${path}">${link} ${icon('arrow')}</a>`:''}</article>`).join('')}</div></div>`
	})
	D.register(['login','register','forgot','account','contact'],page=>{
		const account=page==='account',contact=page==='contact',login=page==='login',forgot=page==='forgot'
		const name={login:'Sign in',register:'Create account',forgot:'Reset password',account:'My account',contact:'Report a problem'}[page]
		const user=person()
		title(name)
		if(account&&!get('user',true)){D.go('login');return}
		const formFields=contact?`<label class="f-field">What is this about?<select name="issue">${options(['Travel agency','Local host','Payment','Other'])}</select></label>
		${field('Booking reference (optional)','reference')}
		${field('Email','email',user.email,'required','email')}
		<label class="f-field">What happened?<textarea rows="5" required name="message" maxlength="1500"></textarea></label>`:`
		${!login&&!forgot?field('Name','name',user.name,'required'):''}
		${field('Email','email',user.email,'required','email')}
		${!account&&!forgot?field('Sample password','pass','','required autocomplete="off" placeholder="Use a made-up password"','password'):''}
		${login?'<a class="link" href="#forgot">Forgot password?</a>':''}`
		view.innerHTML=`<div class="f-center"><section class="f-card"><div class="eyebrow">iswink · Design preview</div><h1>${name}</h1>
		<form>${formFields}<button class="btn">${account?'Save changes':contact?'Send report':forgot?'Request reset':name} ${icon('arrow')}</button><small>${notify}</small></form>
		<div class="f-alts">${account?'<a class="link" href="#travel">My travel</a><a class="link" href="#shop">Shop orders</a><button class="link" id="sign-out">Sign out</button>':contact?'<a href="#travel" class="link">Find my booking</a>':login?'<a href="#register" class="link">Create account</a>':'<a href="#login" class="link">Back to sign in</a>'}</div>
		</section></div>`
		if(account)view.querySelector('#sign-out').onclick=D.logout
		view.querySelector('form').onsubmit=e=>{
			e.preventDefault()
			const data=values(e.target)
			if(contact||forgot){
				e.target.innerHTML=`<h2>${contact?'Report preview saved':'Reset request preview'}</h2><p>${contact?'In a live booking the platform would review your report and contact you by email.':'A live account would receive a link to reset its password.'} No email was sent.</p>`
				if(contact)set('report',data)
				return
			}
			set('profile',{email:data.email,name:data.name||'Alex Morgan'})
			set('user',true)
			D.refreshHeader()
			if(!account)D.go(D.last||'account')
			D.toast(account?'Changes saved':'Signed in to the preview')
		}
	})
})()
