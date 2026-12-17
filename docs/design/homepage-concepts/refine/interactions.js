// This is an offline UI study. No requests, account access, storage or enquiry submissions.
const skinKeys=Object.keys(designs)
const knownSections=['start','why','planner','ideas','companion','team','options','routes','process','trust','faq','footer']
let skin, slide=0, carouselTimer, scenario=0, packageIndex=0, tripType=-1, samePhoto=false
const dialog=$('dialog')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const plan=$('#inquiry')
const fixedSkin=document.body.dataset.template
const compactNav=matchMedia(fixedSkin?'(max-width:1024px)':'(max-width:1000px)')
const compactContent=matchMedia(fixedSkin?'(max-width:720px)':'(max-width:760px)')
function bannerArt(){
  return designs[samePhoto&&designs[skin].family==='jade'?'jade':skin]
}
function changeSkin(key) {
  skin=skinKeys.includes(key)?key:'gold'
  document.body.dataset.skin=designs[skin].family||skin
  document.body.dataset.edition=skin
  document.body.classList.toggle('same-photo',samePhoto)
  for(const [i,el] of $$('.shot').entries()){
    const [source,,alt]=bannerArt()[i?'second':'first']
    if(el.getAttribute('src')!==assets[source])el.src=assets[source]
    el.alt=alt
  }
  showSlide(slide)
}
function showSlide(value){
  slide=value
  const design=bannerArt()
  const banner=$('.hero')
  banner.dataset.slide=slide
  $$('.shot').forEach((el,i)=>el.setAttribute('aria-hidden',String(slide!==i)))
  $$('.selector button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===slide)))
  $('.hero .eyebrow span').textContent=design.kickers?.[slide]||(slide?'Private companion service':'China private travel specialists')
  $('.hero h1').innerHTML=slide?'See China with<br><em>a local host.</em>':design.heading
  if(skin==='jade') $('.hero h1 em').insertAdjacentHTML('beforeend',inkUnderline)
  $('.hero .lead').textContent=slide?design.hostIntro:design.intro||
    'Our local planners build your private trip around your dates, interests and pace.'
  $('.hero .button span').textContent=design.actions?.[slide]||(slide?'Meet our companions':'Customize for free')
  $('.hero .button').href=slide?'#companion':'#planner'
  $('.next-shot b').textContent=slide?'Custom travel':'Travel companions'
  $('.next-shot img').src=assets[design[slide?'first':'second'][0]]
  $('.place span').textContent=design[slide?'second':'first'][1]
  if(parent!==window)parent.postMessage({kind:'slide',slide},'*')
  if(!reduced.matches) $('.hero-copy').animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:390,easing:'ease-out'})
}
function play(enable) {
  clearInterval(carouselTimer)
  carouselTimer=enable?setInterval(()=>showSlide(1-slide),6500):null
  $('.autoplay').setAttribute('aria-pressed',String(enable))
  $('.autoplay').setAttribute('aria-label',enable?'Pause slideshow':'Play slideshow')
}
$('.autoplay').onclick=() => play(!carouselTimer)
function manualSlide(i=1-slide){play(false);showSlide(i)}
$('.next-shot').onclick=()=>manualSlide()
$$('.selector [data-slide]').forEach(b=>b.onclick=()=>manualSlide(+b.dataset.slide))
$('.hero').onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();manualSlide()}
}
let touch
$('.hero').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
$('.hero').addEventListener('touchend',e=>{
  if(!touch)return
  const dx=e.changedTouches[0].clientX-touch.clientX
  const dy=e.changedTouches[0].clientY-touch.clientY
  if(Math.abs(dx)>48 && Math.abs(dy)<Math.abs(dx)/2) manualSlide()
  touch=null
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)})
new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)play(false)}).observe($('.hero'))
changeSkin(fixedSkin||new URLSearchParams(location.search).get('skin'))

// Menus work with click, keyboard or touch. No automatic switching as the cursor crosses another group.
const menus=[
 [['Beijing','trip',1],['Xi’an','trip',10],['Chengdu','trip',3],['Chongqing','trip',3],['Zhangjiajie','trip',9],['Guilin','trip',0],['Yunnan','trip',5],['Tibet','trip',6],['Silk Road','trip',4],['Shanghai','trip',8],['Jiangnan water towns','trip',7],['Sanya','trip',2]],
 [['Private custom trips','jump','planner'],['Business travel','style',0],['Companion service','jump','companion'],['Full service','full','options']],
 [['Cultural trips','style',2],['Family travel','style',1],['Food trips','trip',3],['Photography routes','trip',0],['Outdoor adventures','trip',9],['Themed trips','style',3]],
 [['Before you go','tip',3],['Transport','tip',0],['Local culture','tip',1],['Water towns','tip',2],['FAQs','jump','faq']]
]
const menuToggle=$('.menu-toggle')
const popup=$('#submenu')
function closeNav(all=true) {
  $$('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'))
  popup.hidden=true
  if(all) menuToggle.setAttribute('aria-expanded','false')
}
menuToggle.onclick=()=>{
  const expand=menuToggle.getAttribute('aria-expanded')==='false'
  closeNav()
  menuToggle.setAttribute('aria-expanded',String(expand))
}
$$('[data-menu]').forEach(b=>b.onclick=()=>{
  const wasOpen=b.getAttribute('aria-expanded')==='true'
  closeNav(false)
  if(wasOpen)return
  const i=+b.dataset.menu
  b.setAttribute('aria-expanded','true')
  b.after(popup)
  popup.hidden=false
  popup.innerHTML='<div>'+label(navItems[i])+menus[i].map(([title,action,value])=>
    '<button data-'+action+'="'+value+'">'+title+icon('out')+'</button>').join('')+
    '</div><button data-trip="'+[1,0,5,7][i]+'">'+img(['beijing','guilin','yunnan','gardens'][i])+'<span>Featured trip '+icon('out')+'</span></button>'
})
document.addEventListener('click',e=>{
  if(!e.target.closest('[data-menu],.menu-toggle'))closeNav()
})
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  const open=$('[data-menu][aria-expanded=true]')
  if(open||menuToggle.getAttribute('aria-expanded')==='true'){
    closeNav()
    ;(compactNav.matches?menuToggle:open)?.focus()
  }
})
$('.sitebar').addEventListener('focusout',e=>{
  if(e.relatedTarget&&!$('.sitebar').contains(e.relatedTarget))closeNav()
})
compactNav.addEventListener('change',()=>closeNav())

function jump(id,instant=false){
  const target=document.getElementById(id)
  if(!target)return
  if(dialog.open)dialog.close()
  closeNav()
  if(id==='top'||id==='start'){window.scrollTo({top:0,behavior:instant||reduced.matches?'instant':'smooth'});return}
  if(!instant){
    target.tabIndex=-1
    target.focus({preventScroll:true})
  }
  const y=scrollY+target.getBoundingClientRect().top-$('.sitebar').offsetHeight
  window.scrollTo({top:y,behavior:instant||reduced.matches?'instant':'smooth'})
}
function selectStyle(i) {
  tripType=i
  $$('.choices [data-style]').forEach((el,n)=>el.setAttribute('aria-pressed',String(i===n)))
  $('.picked').innerHTML=i===-1?'':'<button type="button" data-clear aria-label="Clear trip style">'+styles[i][1]+icon('close')+'</button>'
}
function talk(i,animate=false) {
  scenario=i
  $$('[data-scenario]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.scenario===i)))
  $('.chat-body').innerHTML=chats[i].chat.map((m,n)=>'<div class="bubble '+(n<2?'visitor':'agent')+'">'+m+'</div>').join('')
  if(animate&&!reduced.matches)$$('.bubble').forEach((el,n)=>{
    el.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:245,delay:n*240,easing:'ease-out',fill:'both'})
  })
}
talk(0)
$('#replay').onclick=()=>talk(scenario,true)
function choosePackage(i) {
  packageIndex=i
  $$('[data-package]').forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
  render('#steps',steps(packages[i].steps)+button('data-plan="'+i+'"',packages[i].action))
}
choosePackage(0)

function showDetail(title,category,body,image=''){
  closeNav()
  play(false)
  render('.dialog-content',image+'<div class="inner">'+label(category)+'<h2 id="detail-title">'+title+'</h2>'+body+'</div>')
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  $('dialog .close').focus({preventScroll:true})
}
$('dialog .close').onclick=()=>dialog.close()
dialog.onclick=e=>{
  if(e.target!==dialog)return
  const box=dialog.getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
}
const row=(attr,title,sub='')=>'<button class="row" '+attr+'><span>'+title+(sub?'<small>'+sub+'</small>':'')+'</span>'+icon('out')+'</button>'
function trip(i){
  const [photo,name,days,,desc,places]=trips[i]
  showDetail(name,'Sample route · '+days+' days','<p>'+desc+'</p>'+checks(places)+button('data-use="'+i+'"','Customize this itinerary'),img(photo))
}
function person(i){
  const [name,role,where,specialty,copy]=team[i]
  showDetail(name,role+' · '+where,'<h3>'+specialty+'</h3><p>'+copy+'</p>'+button('data-host="'+i+'"','Ask about this host')+'<small class="note">Illustrative profile. No booking will be made.</small>',portrait(i))
}
function guide(i){
  const [photo,name,copy]=tips[i]
  showDetail(name,'Travel tips','<p>'+copy+'</p>'+button('data-info="tips"','Other travel tips'),img(photo))
}
function info(key){
  switch(key){
    case 'account': return showDetail('Your trips','Account preview','<p>In the live service, sign in to manage your trip requests and contact a planner. Explore these examples without signing in.</p>'+row('data-info="trips"','Explore sample trips'))
    case 'language': return showDetail('Language','iswink','<p>English is currently the only available language.</p>'+row('data-dismiss','English ✓'))
    case 'trips': return showDetail('Find a route','Trip ideas',trips.map((t,i)=>row('data-trip="'+i+'"',t[1],t[2]+' days')).join(''))
    case 'tips': return showDetail('Travel tips','Before you go',tips.map((t,i)=>row('data-tip="'+i+'"',t[1])).join(''))
    case 'staff': return showDetail('Meet the team','Sample profiles',team.map((t,i)=>row('data-person="'+i+'"',t[0],t[1]+' · '+t[2])).join(''))
    case 'chat': return showDetail('Ask an advisor','Service preview','<p>Live chat requires an account on the main site. Preview a matching conversation or write a trip brief below.</p>'+row('data-jump="companion"','See a conversation')+row('data-jump="planner"','Write a trip brief'))
    case 'host': return showDetail('Meet a local host',chats[scenario].name,'<p>Choose a sample profile or add this request to your trip brief.</p>'+row('data-info="staff"','Explore the team')+button('data-request','Add to my trip brief'))
  }
}

function fillBrief(note,place) {
  const notes=plan.elements.requirements
  const field=plan.elements.destination
  if(place&&!field.value.trim())field.value=place
  if(note&&!notes.value.includes(note))notes.value=[notes.value.trim(),note].filter(Boolean).join('\n')
  jump('planner')
}
document.addEventListener('click',event=>{
  const el=event.target.closest('button,a')
  if(!el)return
  const d=el.dataset
  if(el.matches('a[href^="#"]')){
    event.preventDefault()
    if('full' in d)choosePackage(2)
    jump(el.hash.slice(1))
  } else if(d.jump)jump(d.jump)
  else if(d.full){choosePackage(2);jump('options')}
  else if(d.style!=null) {
    const nav=el.closest('nav')
    selectStyle(!nav&&tripType===+d.style?-1:+d.style)
    if(nav) jump('planner')
  }
  else if('clear' in d)selectStyle(-1)
  else if(d.scenario!=null) {
    talk(+d.scenario,true)
    if(el.closest('.intro')&&compactContent.matches)jump('companion')
  }
  else if(d.package!=null)choosePackage(+d.package)
  else if(d.info)info(d.info)
  else if(d.trip!=null)trip(+d.trip)
  else if(d.person!=null)person(+d.person)
  else if(d.tip!=null)guide(+d.tip)
  else if(d.use!=null)fillBrief('Based on '+trips[d.use][1]+' ('+trips[d.use][2]+' days).',trips[d.use][1])
  else if(d.host!=null)fillBrief('I’m interested in a day with '+team[d.host][0]+'.',team[d.host][2])
  else if('request' in d)fillBrief('I’d like to ask about a travel companion for '+chats[scenario].name.toLowerCase()+'.')
  else if(d.plan==='1')info('host')
  else if(d.plan!=null)fillBrief(d.plan==='2'?'I’d like both a custom itinerary and a travel companion.':'')
  else if('dismiss' in d)dialog.close()
})
function validate(input){
  const valid=!!input.value.trim()
  input.setAttribute('aria-invalid',String(!valid))
  $('#hint-'+input.name).textContent=valid?'':input.name==='name'?'Please enter your name.':'Add an email, phone or WeChat ID.'
  return valid
}
const required=$$('input[required]',plan)
required.forEach(input=>{
  input.onblur=()=>validate(input)
  input.oninput=()=>{if(input.hasAttribute('aria-invalid'))validate(input)}
})
plan.onsubmit=event=>{
  event.preventDefault()
  const invalid=required.filter(el=>!validate(el))
  if(invalid.length){invalid[0].focus();return}
  const style=tripType>=0?styles[tripType][1]:'Private trip'
  showDetail('Your trip brief',style,'<p>Preview complete. Nothing has been sent or saved. You can edit your details before leaving this page.</p><dl></dl>'+button('data-dismiss','Continue editing'))
  for(const label of $$('label',plan)){
    const value=$('input,textarea',label).value.trim()
    if(!value)continue
    const key=document.createElement('dt')
    key.textContent=label.firstChild.textContent.trim()
    const text=document.createElement('dd')
    text.textContent=value
    $('dialog dl').append(key,text)
  }
}
$('#news').onsubmit=e=>{
  e.preventDefault()
  $('#news small').textContent='Preview only. No email address was saved.'
}
function activeSection(){
  const top=$('.sitebar').offsetHeight+30
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-5)return 'footer'
  return knownSections.filter(id=>document.getElementById(id).getBoundingClientRect().top<=top).pop()||'start'
}
function redraw(){
  $('.sitebar').classList.toggle('moved',scrollY>15)
  const at=activeSection()
  $('.floatbar').hidden=scrollY<innerHeight*.8||$('#footer').getBoundingClientRect().top<innerHeight||at==='planner'
  if(window.parent!==window&&at!==redraw.last){
    redraw.last=at
    parent.postMessage({kind:'section',id:at},'*')
  }
}
let scheduled=false
window.addEventListener('scroll',()=>{
  if(!scheduled)requestAnimationFrame(()=>{scheduled=false;redraw()})
  scheduled=true
},{passive:true})
redraw()
// Keep the selected section, carousel, trip brief and other selections across skin changes.
if(window.parent!==window){
  window.addEventListener('message',event=>{
    const message=event.data
    if(event.source!==parent||message?.kind!=='study')return
    const current=activeSection()
    const top=document.getElementById(current).getBoundingClientRect().top
    if(!fixedSkin&&typeof message.samePhoto==='boolean'&&message.samePhoto!==samePhoto){
      samePhoto=message.samePhoto
      changeSkin(message.skin||skin)
    } else if(!fixedSkin&&skinKeys.includes(message.skin))changeSkin(message.skin)
    if(knownSections.includes(message.id)){
      if(message.id==='start'&&message.show!=null)manualSlide(message.show===1?1:0)
      jump(message.id,true)
    }
    else if(message.skin)window.scrollBy({top:document.getElementById(current).getBoundingClientRect().top-top,behavior:'instant'})
    redraw()
  })
  window.parent.postMessage({kind:'ready'},'*')
}
