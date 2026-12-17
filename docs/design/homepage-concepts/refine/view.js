// Shared structure follows pages/index/index.vue. Only the skin and banner treatment vary.
const $ = (s,root=document) => root.querySelector(s)
const $$ = (s,root=document) => Array.from(root.querySelectorAll(s))
const pictograms = {
  map:'<path d="m2 5 6-2.5 8 3L22 3v16l-6 2.5-8-3L2 21Zm6-2.5v16m8-13v16"/>',
  right:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
  out:'<path d="M5 19 19 5M5 5h14v14"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  pause:'<path d="M9 5v14m6-14v14" stroke-width="3"/>',
  play:'<path d="m7 5 12 7-12 7z" fill="currentColor"/>',
  globe:'<circle cx="12" cy="12" r="9.8"/><ellipse cx="12" cy="12" rx="4.7" ry="9.8"/><path d="M2.4 9h19.2m-19.2 6h19.2"/>',
  person:'<circle cx="12" cy="7" r="4.2"/><path d="M3.8 21v-1a7 7 0 0 1 7-6h2.4a7 7 0 0 1 7 6v1"/>',
  menu:'<path d="M2 6h20M2 12h20M2 18h16"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  spark:'<path d="M10 4c.7 5.4 2 7 8 9-6 1.5-7 3-8 9-.8-5.6-2-7.6-8-9 5.7-1.7 7-3.2 8-9ZM19 2v6m-3-3h6"/>',
  family:'<circle cx="9" cy="7" r="4"/><circle cx="18" cy="10" r="3"/><path d="M2 21v-1a7 7 0 0 1 14 0v1M16 15q6-1 6 6"/>',
  case:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V3h8v4M2 11l8 2h4l8-2m-12 2v2h4v-2"/>',
  temple:'<path d="M3 11q6 0 9-7 3 7 9 7m-18 0h18M12 2v2M6 11v9m12-9v9m-8 0v-6h4v6M3 20h18M1 22h22M6 8l-1-1m13 1 1-1"/>',
  culture:'<path d="M2 9h20L12 3ZM5 11v7m5-7v7m4-7v7m5-7v7M3 18h18M1 21h22"/>',
  camera:'<path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
  shield:'<path d="M12 2q5 3 9 3v6q0 7-9 11-9-4-9-11V5q4 0 9-3Z"/><path d="m8 12 3 3 5-6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
  headset:'<path d="M3 15v-4a9 9 0 1 1 18 0v4m0 0c0 5-3 6-8 6"/><rect x="3" y="11" width="4" height="7" rx="1.5"/><rect x="17" y="11" width="4" height="7" rx="1.5"/>',
  wallet:'<path d="M19 7V3L4 6q-2 .5-2 3v10q0 2 2 2h16V7H4m17 5h-5a2 2 0 1 0 0 4h5z"/>',
  heart:'<path d="M12 21 4 13C-2 6 6-1 12 6 18-1 26 6 20 13Z"/>',
  route:'<circle cx="5" cy="18" r="3"/><path d="M8 18h10a3 3 0 0 0 0-6H6a3 3 0 0 1 0-6h3m11-1c0 3-4 5-4 5s-4-2-4-5a4 4 0 0 1 8 0Z"/>',
  chat:'<path d="M8 19 3 22l1-6a9 9 0 1 1 4 3Z"/><path d="M8 11h.1m4 0h.1m4 0h.1" stroke-width="2.4"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.7 1.7M18.3 18.3 20 20M4 20l1.7-1.7M18.3 5.7 20 4"/>',
  compass:'<circle cx="12" cy="12" r="10"/><path d="m7 17 3-7 7-3-3 7Z"/>'
}
const icon = key => '<svg class="ic '+key+'" viewBox="0 0 24 24" aria-hidden="true">'+pictograms[key]+'</svg>'
const img = (key,alt='',eager=false) => '<img src="'+assets[key]+'" alt="'+alt+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+'>'
const render = (target,inner) => {$(target).innerHTML=inner}
const label = text => '<div class="eyebrow">'+text+'</div>'
const heading = (title,sub='',link='') => '<div class="section-title'+(link?' with-link':'')+'"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+link+'</div>'
const more = (action,text) => '<button class="text-link" '+action+'>'+text+icon('right')+'</button>'
const button = (attr,text) => '<button class="button'+(document.body.dataset.template?' iw-action':'')+'" '+attr+'>'+text+icon('right')+'</button>'
const wrap = html => '<div class="wrap">'+html+'</div>'
const mark = (light=false) => '<a href="#top" class="logo" aria-label="iswink home">'+img(light?'light':'w','',true)+'</a>'
const navItems = ['Popular Destinations','Custom Travel','Themed Trips','Travel Tips']
render('.sitebar', wrap(`
  <button aria-label="Toggle navigation" class="menu-toggle" aria-expanded="false" aria-controls="menu">${icon('menu')}${icon('close')}</button>
  ${mark()}
  <nav aria-label="Main" id="menu">
    ${navItems.map((n,i)=>'<button data-menu="'+i+'" aria-controls="submenu" aria-expanded="false">'+n+icon('down')+'</button>').join('')}
    <a href="#ideas">Trip Ideas</a><a href="#team">Our Team</a>
    <div hidden id="submenu" aria-label="Explore"></div>
  </nav>
  <div class="account">
    <button data-info="language" aria-label="Language">${icon('globe')}</button>
    <button data-info="account" aria-label="Your account">${icon('person')}</button>
  </div>`))

// Use the two original services and keep the same anchor targets in every design.
const ornament = '<svg class="sunrise" viewBox="0 0 42 22" aria-hidden="true"><path d="M2 19h38M8 16a13 13 0 0 1 26 0M13 16l7-8 5 6 3-3 5 5M3 16h3M36 16h3"/></svg>'
const inkUnderline='<svg class="sweep" viewBox="0 0 190 14" aria-hidden="true" preserveAspectRatio="none"><path d="M2 11Q80-5 174 4Q196 7 184 9Q97 5 4 14Z"/></svg>'
render('#start',`
  <div class="shots"><img alt="" fetchpriority="high" class="shot"><img alt="" class="shot"></div>
  <div class="hero-shade"></div>
  <div class="wrap banner-box">
    <div class="hero-copy" aria-live="polite">
      <p class="eyebrow">${ornament}<span></span></p>
      <h1></h1>
      <p class="lead"></p>
      <a class="button" href="#planner"><span></span>${icon('right')}</a>
    </div>
    <div class="controls">
      <div class="selector" aria-label="Select service" role="group">
        <button data-slide="0" aria-label="Custom travel"><span>01</span>${icon('map')}<b>Custom travel</b></button>
        <button data-slide="1" aria-label="Companion service"><span>02</span>${icon('family')}<b>Travel companions</b></button>
      </div>
      <button class="autoplay" aria-pressed="false" aria-label="Play slideshow">${icon('play')}${icon('pause')}</button>
    </div>
    <button class="next-shot"><img alt=""><span><small>Explore next</small><b></b></span>${icon('right')}</button>
    <span class="place">${icon('pin')}<span></span></span>
  </div>`)
const featuredIcons=[
 '<path d="M6 43h52M11 47h42M21 51h22M15 41V29m35 12V29M24 42V30m17 12V30M31 42v-8h4v8M9 26q15-1 23-12 8 11 23 12-22 4-46 0Zm7-10q8 1 16-9 7 9 16 9-16 5-32 0Zm16-8V3M7 26l-2-3m52 3 2-3M19 31h26"/>',
 '<circle cx="33" cy="30" r="19"/><circle cx="33" cy="30" r="23"/><path d="m24 40 6-13 13-7-7 13Zm7-13 5 6M33 11v4m0 30v4M14 30h4m30 0h4M3 15h5m-2-3v6m49 28h5m-2-3v6"/>',
 '<path d="M13 34v-7a19 19 0 0 1 38 0v7M13 23a3 3 0 0 1 4 0v17a3 3 0 0 1-4 0q-6 0-6-8 0-8 6-8Zm38 0a3 3 0 0 0-4 0v17a3 3 0 0 0 4 0q6 0 6-8 0-8-6-8Zm0 18q0 10-16 10"/><rect x="27" y="49" width="9" height="4" rx="2"/><path d="M22 29v4m5-8v12m5-16v20m5-16v12m5-8v4"/>'
]
function infoGrid(list,feature=false){
 return '<div class="facts">'+list.map(([i,title,sub],n)=>'<article>'+
   (feature?'<div class="feature-icon"><svg viewBox="0 0 64 58" aria-hidden="true">'+featuredIcons[n]+'</svg></div>':icon(i))+
   '<div><h3>'+title+'</h3><p>'+sub+'</p></div></article>').join('')+'</div>'
}
render('#why',wrap(heading('Why choose <em>iswink</em>','Local knowledge and personal support, from the first idea to the last stop.')+infoGrid(benefits,true)))

function choices(items,attr) {
  return '<div class="choices">'+items.map(([i,t,s],n)=>'<button data-'+attr+'="'+n+'" aria-pressed="false">'+icon(i)+'<span><b>'+t+'</b><small>'+s+'</small></span></button>').join('')+'</div>'
}
function checks(list) {
 return '<ul class="checks">'+list.map(s=>'<li>'+icon('check')+s+'</li>').join('')+'</ul>'
}
const field = (title,key,placeholder,required=false) => `<label>${title}${required?'<span aria-hidden="true"> *</span>':''}
  <input name="${key}" placeholder="${placeholder}" ${required?'required':''} maxlength="120" aria-describedby="hint-${key}">
  <small id="hint-${key}" class="error"></small></label>`
render('#planner',wrap(`
  <div class="split plan">
    <div class="intro">${label('Private custom travel')}
      <h2>Start your <em>China journey</em></h2>
      <p>Your planner builds the route around your dates, budget and interests. Start with a travel style or share your own ideas.</p>
      ${checks(['A private trip for your group','A flexible route at your pace','Free initial consultation'])}
      ${choices(styles,'style')}
    </div>
    <form id="inquiry" novalidate autocomplete="off">
      <h3>Customize for free</h3>
      <p>Tell us what you have in mind.</p>
      <div class="fields">
        ${field('Name','name','Your name',true)}
        ${field('Contact','contact','Email, phone or WeChat',true)}
        ${field('Destination','destination','e.g. Beijing, Guilin')}
        ${field('Travelers','travelers','e.g. 2 adults, 1 child')}
        <label class="wide">Requirements<textarea name="requirements" rows="3" placeholder="Dates, budget and anything you’d love to do…" maxlength="1500"></textarea></label>
      </div>
      <div class="picked" aria-live="polite"></div>
      ${button('type="submit"','Customize for free')}
      <small class="note">Preview only. Your details stay on this page.</small>
    </form>
  </div>`))
function tripCard(index,full=false){
 const [photo,name,days,short,desc]=trips[index]
 return `<button class="trip-card" data-trip="${index}">
  <div class="photo">${img(photo)}<span class="duration">${icon('clock')}${days} days</span></div>
  <div class="summary"><h3>${name}</h3><p>${full?desc:short}</p><span>View itinerary ${icon('out')}</span></div></button>`
}
const tripGrid = (indexes,full) => '<div class="cards">'+indexes.map(i=>tripCard(i,full)).join('')+'</div>'
render('#ideas',wrap(heading('Sample <em>itineraries</em>','Choose a route to adapt to your dates and budget.',more('data-info="trips"','All itineraries'))+tripGrid([0,1,2,3])))

render('#companion',wrap(`
  <div class="split companion">
    <div class="messages">
      <div class="advisor"><span>${icon('chat')}</span><div><b>iswink advisor</b><small>Matching example</small></div>
        <button id="replay" aria-label="Replay conversation"><svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/></svg></button>
      </div>
      <div class="chat-body" aria-live="polite"></div>
      <div class="scenarios">${chats.map((c,i)=>'<button data-scenario="'+i+'">'+c.name+'</button>').join('')}</div>
    </div>
    <div class="intro">${label('Local hosts')}
      <h2>Travel <em>companions</em></h2>
      <p>Meet a local for a few hours or bring a host along for a special day. Pick a scene to see how the match works.</p>
      ${checks(['One-to-one local support','A meeting time that suits you','Help with special occasions'])}
      ${choices(chats.map(c=>[c.icon,c.name,c.hint]),'scenario')}
      ${button('data-info="host"','Consult &amp; book')}
    </div>
  </div>`))
function portrait(n){
 return '<div class="portrait n'+n+'" role="img" aria-label="Illustrative portrait"><div></div></div>'
}
const hostCard = (item,n)=>`<button class="host" data-person="${n}">${portrait(n)}<div class="summary">
  <h3>${item[0]}</h3><p>${item[1]} · ${item[2]}</p><span>${item[3]}${icon('out')}</span></div></button>`
render('#team',wrap(heading('Our <em>service team</em>','Meet the people behind your journey.',more('data-info="staff"','View all'))+
  '<div class="cards">'+team.map(hostCard).join('')+'</div><div class="disclosure">Sample profiles with illustrative portraits.</div>'))
render('#options',wrap(heading('Choose your <em>service</em>','Select the support you need to see how it works.')+`
  <div class="order">
    <div class="packages">
      ${packages.map((item,i)=>'<button data-package="'+i+'">'+icon(item.icon)+'<span><strong>'+item.name+'</strong><small>'+item.desc+'</small></span><span class="radio"></span></button>').join('')}
    </div>
    <div id="steps" aria-live="polite"></div>
  </div>`))
render('#routes',wrap(heading('Signature <em>routes</em>','Four journeys you can take as planned or make your own.')+tripGrid([4,5,6,7],true)))
function steps(items) {
 return '<ol>'+items.map(([t,d],i)=>'<li><span>0'+(i+1)+'</span><div><h3>'+t+'</h3><p>'+d+'</p></div></li>').join('')+'</ol>'
}
render('#process',wrap(heading('Customize in <em>four steps</em>')+steps(processSteps)))
render('#trust',wrap(heading('Travel with <em>confidence</em>')+infoGrid(assurances)))
render('#faq',wrap(heading('Frequently asked <em>questions</em>')+
 '<div class="questions">'+faqs.map(([title,copy],index)=>'<details name="faq" '+(index===0?'open':'')+'><summary>'+title+icon('plus')+'</summary><p>'+copy+'</p></details>').join('')+'</div>'))
render('#footer',wrap(`
  <div class="columns">
    <div><h3>Travel Services</h3><a href="#planner">Custom Trip</a><a href="#ideas">Trip Ideas</a><a href="#companion">Book Companion</a><a href="#options" data-full>Full Service</a><a href="#team">Our Team</a></div>
    <div><h3>Travel Guides</h3><button data-info="tips">All Guides</button><button data-info="trips">Popular Destinations</button><a href="#planner">Custom Travel</a><a href="#routes">Themed Trips</a><button data-info="tips">Travel Tips</button></div>
    <div><h3>Support</h3><a href="#faq">Frequently Asked Questions</a><a href="#planner">Contact a Planner</a></div>
    <form id="news" autocomplete="off"><h3>Travel notes from China</h3><p>Get trip ideas in your inbox.</p>
      <label><input type="email" required aria-label="Email address for newsletter" placeholder="Email address"><button aria-label="Subscribe">${icon('right')}</button></label>
      <small role="status"></small></form>
  </div>
  <div class="credits">${mark(true)}<span>© 2026 iswink. All rights reserved.</span><a href="#top">Back to top ${icon('up')}</a></div>
`))
render('.floatbar',`<button aria-label="Ask an advisor" data-info="chat">${icon('chat')}<span>Ask an advisor</span></button>
  <a href="#planner" aria-label="Customize a trip">${icon('route')}<span>Customize a trip</span></a>`)
render('dialog .close',icon('close'))
document.documentElement.style.setProperty('--headshots','url("'+assets.people+'")')
