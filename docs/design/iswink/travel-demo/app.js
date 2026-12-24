(() => {
	const {icon,view} = D
	const header=document.querySelector('#topbar')
	const compact=matchMedia('(max-width:1024px)')
	const logo='<a class="d-brand" href="#home"><img src="../../../../assets/brand/iswink/iswink.svg" alt="iswink"></a>'
	const sections=[
		['Destinations',[['destinations','All destinations'],...D.cities.map(c=>['city/'+c.id,c.name])]],
		['Plan a trip',[['custom','Private trip'],['full','Trip with a local host'],['enquiry','Local host only']]],
		['Local hosts',[['hosts','Find a local host'],['stories','Local stories'],['join','Become a host']]],
		['Travel tips',[['guides','Travel guides'],['help','Help & support'],['about','How it works']]]
	]
	const rows=items=>items.map(([url,label,symbol])=>`<a href="#${url}">${symbol?icon(symbol):''}${label}</a>`).join('')
	function group(name,content,img=''){
		const key='d-'+name.toLowerCase().replaceAll(' ','-')
		return `<div class="d-group"><button aria-expanded="false" aria-controls="${key}" aria-label="${name}">${img ? icon(img) : name+icon('chevron')}</button><div class="d-panel" id="${key}" hidden>${content}</div></div>`
	}
	let opened, timer, pinned
	function dismiss(focus=false){
		clearTimeout(timer)
		if(!opened)return
		opened.lastElementChild.hidden=true
		const trigger=opened.firstElementChild
		trigger.setAttribute('aria-expanded','false')
		opened=null
		pinned=false
		if(focus)trigger.focus({preventScroll:true})
	}
	function mobile(open) {
		dismiss()
		const btn=header.querySelector('.d-mobile')
		btn.setAttribute('aria-expanded',String(open))
		btn.innerHTML=icon(open?'close':'menu')
		header.querySelector('.d-nav').classList.toggle('open',open)
	}
	function expand(g,click=false){
		if(compact.matches && g.querySelector('#d-account'))return
		if(opened!==g){
			dismiss()
			if(g.closest('.d-tools'))mobile(false)
			opened=g
			g.firstElementChild.setAttribute('aria-expanded','true')
			g.lastElementChild.hidden=false
		}
		clearTimeout(timer)
		if(click)pinned=true
	}
	function setupHeader(){
		dismiss()
		const user=D.get('user',true)
		const links=user ? rows([['account','My account','person'],['travel','My travel','map'],['shop','Shop orders','calendar']])+'<button class="d-logout">'+icon('out')+'Sign out</button>' : rows([['login','Sign in','person'],['register','Create account','plus']])
		header.innerHTML=`<div class="wrap d-bar">
			<button class="d-mobile" aria-label="Navigation" aria-expanded="false" aria-controls="d-navigation">${icon('menu')}</button>
			${logo}
			<nav class="d-nav" id="d-navigation" aria-label="Travel">
				${group(sections[0][0],rows(sections[0][1]))}<a href="#trips">Trip ideas</a>
				${sections.slice(1).map(([name,items])=>group(name,rows(items))).join('')}
				<a href="#travel" class="d-small-travel">My travel</a>
			</nav>
			<div class="d-tools"><a href="#travel">${icon('map')} My travel</a>
			${group('Language','<button class="d-english" lang="en">English'+icon('check')+'</button>','globe')}
			${group('Account',links,'person')}</div>
		</div>`
		for (const g of header.querySelectorAll('.d-group')){
			const trigger=g.firstElementChild
			g.onpointerenter=e=>{if(e.pointerType==='mouse'&&!compact.matches)expand(g)}
			g.onpointerleave=()=>{if(!pinned&&!compact.matches)timer=setTimeout(()=>{if(opened===g)dismiss()},170)}
			trigger.onclick=()=>{
				if(compact.matches&&g.querySelector('#d-account')){
					mobile(false)
					D.go(user?'account':'login')
				}else if(pinned&&opened===g)dismiss()
				else expand(g,true)
			}
			g.onkeydown=e=>{
				if(!['ArrowUp','ArrowDown'].includes(e.key))return
				e.preventDefault()
				expand(g,true)
				const items=Array.from(g.lastElementChild.querySelectorAll('a,button'))
				const i=items.indexOf(document.activeElement)
				items[(i<0 ? e.key==='ArrowDown'?0:items.length-1 : (i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length)].focus()
			}
		}
		header.querySelector('.d-english').onclick=()=>dismiss(true)
		header.querySelector('.d-mobile').onclick=e=>mobile(e.currentTarget.getAttribute('aria-expanded')==='false')
		const logout=header.querySelector('.d-logout')
		if(logout)logout.onclick=D.logout
	}
	D.logout=()=>{
		D.set('user',false)
		setupHeader()
		D.go('home')
		D.toast('Signed out of the preview')
	}
	D.refreshHeader=setupHeader
	setupHeader()
	document.addEventListener('keydown',e=>{
		if(e.key!=='Escape')return
		if(opened)dismiss(true)
		else if(header.querySelector('.d-nav.open')){
			mobile(false)
			header.querySelector('.d-mobile').focus()
		}
	})
	document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))mobile(false)})
	document.addEventListener('focusin',e=>{
		if(opened&&!opened.contains(e.target))dismiss()
		if(!header.contains(e.target)&&header.querySelector('.d-nav.open'))mobile(false)
	})
	compact.addEventListener('change',()=>mobile(false))
	document.querySelector('#sitefoot').innerHTML=`<div class="wrap">
	<div class="d-columns"><div>${logo}<p>Private journeys through China, shaped around your interests and the people you meet.</p><a class="link" href="#custom">Plan my trip ${icon('arrow')}</a></div>
	${[['Explore China',[['destinations','Destinations'],['trips','Trip ideas'],['guides','Travel guides'],['stories','Local stories']]],
	['Travel services',[['custom','Private trips'],['full','Trip & host'],['hosts','Local hosts'],['join','Become a host']]],
	['Support',[['about','How it works'],['help','Help centre'],['travel','My travel'],['contact','Report a problem']]]].map(([title,links])=>`<div class="d-column"><h3>${title}</h3>${rows(links)}</div>`).join('')}
	</div><div class="d-legal"><span>© iswink · Design preview with sample data</span><a href="#privacy">Privacy</a><a href="#terms">Terms</a><button id="reset-preview">Reset demo</button></div></div>`
	document.querySelector('#reset-preview').onclick=()=>{
		if(!confirm('Clear the sample requests, comments and changes in this preview?'))return
		try{Object.keys(sessionStorage).filter(k=>k.startsWith('iw-preview:')).forEach(k=>sessionStorage.removeItem(k))}catch{}
		location.replace(location.pathname ? location.href.split('#')[0]+'#home' : '#home')
		location.reload()
	}
	const positions=new Map()
	let previous='', restored=false
	if('scrollRestoration' in history)history.scrollRestoration='manual'
	window.addEventListener('popstate',()=>{restored=Boolean(history.state?.preview)})
	function render(){
		const path=location.hash.slice(1)||'home'
		const [route,query]=path.split('?')
		const [page,id='']=route.split('/')
		if(previous)positions.set(previous,scrollY)
		const y=restored?positions.get(path)||0:0
		restored=false
		history.replaceState({preview:true},'')
		if(!['login','register','forgot'].includes(previous.split('?')[0])&&previous)D.last=previous
		previous=path
		mobile(false)
		document.querySelector('#popup').close()
		document.querySelector('#toast').classList.remove('visible')
		if(typeof D.cleanup==='function')D.cleanup()
		D.cleanup=null
		D.signalController?.abort()
		D.signalController=new AbortController()
		D.signal=D.signalController.signal
		view.replaceChildren()
		document.body.dataset.section=page
		if(window.parent!==window)window.parent.postMessage({previewRoute:route},'*')
		for(const a of header.querySelectorAll('a')) {
			if(a.hash==='#'+route)a.setAttribute('aria-current','page')
			else a.removeAttribute('aria-current')
		}
		if(!D.get('user',true)&&['travel','proposal','payment','add','order','review','feedback','shop'].includes(page)){
			D.go('login')
			return
		}
		const show=D.handler(page)
		if(show) show(page,id,new URLSearchParams(query))
		else {
			D.title('Page not found')
			view.innerHTML='<div class="wrap d-lost"><h1>We couldn’t find this page.</h1><a href="#home" class="btn">Back home</a></div>'
		}
		view.focus({preventScroll:true})
		window.scrollTo(0,y)
	}
	document.addEventListener('click',e=>{
		const a=e.target.closest('a[href^="#"]')
		if(!a || e.metaKey || e.ctrlKey || e.defaultPrevented)return
		if(header.contains(a))mobile(false)
		if(a.hash==='#content'){e.preventDefault();view.focus();return}
		if(a.hash===location.hash){e.preventDefault();window.scrollTo(0,0)}
	})
	window.addEventListener('hashchange',render)
	render()
})()

