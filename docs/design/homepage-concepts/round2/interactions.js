/* Local-only behaviour. Use the existing preview's itinerary viewer and sample collection. */
(() => {
  const design = document.body.dataset.design
  const q = selector => document.querySelector(selector)
  const qa = selector => [...document.querySelectorAll(selector)]
  const photos = qa('.scenery img')
  const series = {
    c1: [['Li River, Guangxi','river'],['Zhangjiajie, Hunan','peaks'],['Lijiang, Yunnan','yunnan']],
    f1: [['Beijing','beijing'],['Guilin','river'],['Shanghai','shanghai']]
  }
  const nights = [
    {
      id:'hotpot', cities:'Chongqing', title:'Hillside lanes & hotpot', photo:'chongqing-hongyadong-night', alt:'Hongyadong at night',
      summary:'Follow a local down Chongqing’s hillside lanes to a table of bubbling hotpot.',
      highlights:['Meet at sunset for a walk down the hillside.','Choose your broth and order a few local favourites together.','Finish with a riverside view of the city lights.']
    },{
      id:'canals', cities:'Wuzhen', title:'Lanterns on the canal', photo:'jiangnan-wuzhen-canal-night', alt:'Wuzhen at dusk',
      summary:'Cross the stone bridges with your host as the lanterns light up the canals of Wuzhen.',
      highlights:['Start on foot before the last daylight fades.','Pause for tea by the canal.','Find a quiet bridge for evening photographs.']
    },{
      id:'bund', cities:'Shanghai', title:'An evening on the Bund', photo:'shanghai-lujiazui-skyline-dusk', alt:'Evening skyline in Shanghai',
      summary:'Watch the lights come on across the Huangpu, then head into the lanes for supper.',
      highlights:['Meet by Suzhou Creek for the walk south.','Watch the ferries pass the skyline from the Bund.','Choose a neighbourhood noodle shop for supper.']
    }
  ]
  const hosts = [
    ['Lin','Let’s walk','Beijing','Photographer','Bring your camera. I’ll show you the quiet lanes behind the Drum Tower and where I stop for breakfast.','See my walk','lanes'],
    ['Yu','Join me in','Chengdu','Tea enthusiast','Take the bamboo chair next to mine. We’ll spend an afternoon over tea and sunflower seeds in People’s Park.','Join me for tea','teaday'],
    ['Mei','Meet me in','Shanghai','Food writer','Come hungry. We’ll share a tray of pan-fried buns and follow the plane trees to a favourite neighbourhood bakery.','See my route','morning']
  ]
  if (design === 'c2') {
    for (const night of nights) samples.push({...night, time:'Evening',style:'Local host'})
    qa('[data-evening]').forEach(el => el.addEventListener('click', () => openTrip(nights[el.dataset.evening].id)))
  }
  if (design === 'e1' || design === 'e2') {
    samples.push({
      id:'morning', cities:'Shanghai', style:'Local host', time:'Half day', title:'Buns & backstreets',
      photo:'shanghai-wukang-road-lane-house', alt:'Shanghai’s tree-lined streets',
      summary:'An unhurried breakfast walk with a local host in Shanghai.',
      highlights:['Order a tray of pan-fried shengjian buns to share.','Walk past the lane houses and stop by a neighbourhood bakery.','Finish with a stroll along Wukang Road.']
    })
  }
  let scene = 0
  function choose(next) {
    scene = (next + photos.length) % photos.length
    photos.forEach((photo,i) => {
      photo.classList.toggle('current', i === scene)
      photo.setAttribute('aria-hidden',String(i !== scene))
    })
    if (series[design]) {
      const [title,trip] = series[design][scene]
      const btn = q('.hero [data-trip]')
      btn.querySelector('span').textContent = title
      btn.dataset.trip = trip
      q('.number, .folio span').textContent = '0' + (scene+1)
      if (design === 'c1') q('.track span').style.translate = (scene * 100) + '%'
    }
    if (design === 'c2') {
      qa('[data-chapter]').forEach((el,i) => el.setAttribute('aria-pressed', String(scene === i)))
      q('.nocturne .hero-copy').textContent = nights[scene].summary
      q('.nocturne [data-evening]').dataset.evening = scene
    }
    if (design === 'e2') {
      const [name,line,city,job,description,label,trip] = hosts[scene]
      q('.portrait').dataset.profile = scene
      q('.portrait .name').textContent = name
      q('.occupation').textContent = job+' · '+city
      q('h1').innerHTML = 'Hi, I’m '+name+'.<br>'+line+'<br><em>'+city+'.</em>'
      q('.hero-copy').textContent = description
      q('.introduction .btn').firstChild.textContent = label+' '
      q('.introduction .btn').dataset.trip = trip
      q('.profiles strong').textContent = '0'+(scene+1)
    }
  }
  let timer
  function autoplay(on) {
    clearInterval(timer)
    timer = null
    const button = q('.story')
    if (!button) return
    button.setAttribute('aria-pressed', String(on))
    button.querySelector('b').textContent = on ? 'Pause scenes' : 'Play scenes'
    if (on) timer = setInterval(() => choose(scene+1), 4800)
  }
  if (photos.length) {
    choose(0)
    qa('[data-shift]').forEach(el => el.addEventListener('click', () => {
      autoplay(false)
      choose(scene + Number(el.dataset.shift))
    }))
    qa('[data-chapter]').forEach(el => el.addEventListener('click', () => choose(Number(el.dataset.chapter))))
    const canvas = q('.portrait,.vista') || q('.hero')
    let start
    canvas.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null }, {passive:true})
    canvas.addEventListener('touchend', e => {
      if (!start) return
      const dx = e.changedTouches[0].clientX - start.clientX
      const dy = e.changedTouches[0].clientY - start.clientY
      if (Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy)) {
        autoplay(false)
        choose(scene + (dx < 0 ? 1 : -1))
      }
      start = null
    })
  }
  if (design === 'c1') {
    q('.story').addEventListener('click', () => {
      if (!timer) choose(scene+1)
      autoplay(!timer)
    })
    document.addEventListener('visibilitychange', () => { if (document.hidden) autoplay(false) })
    new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) autoplay(false) }).observe(q('.hero'))
  }
  if (design === 'f2') {
    const gallery = qa('.gallery button')
    const groups = [
      gallery.map(b=>[b.dataset.trip, b.querySelector('img').getAttribute('src'),b.querySelector('img').alt,b.querySelector('span').textContent.trim()]),
      [
        ['yunnan','media/yunnan-lijiang-old-town.webp','Lijiang and the mountains beyond','Lijiang'],
        ['family','media/chengdu-panda-cubs.webp','Panda cubs resting','Chengdu'],
        ['garden','media/jiangnan-wuzhen-canal-night.webp','Lights on the canal','Wuzhen'],
        ['beijing','media/beijing-great-wall-mountains.webp','The Great Wall','Beijing']
      ],
      [
        ['shanghai','media/shanghai-lujiazui-skyline-dusk.webp','The Bund at sunset','Shanghai'],
        ['river','media/guilin-karst-cliffs-li-river.webp','Karst landscape','Guilin'],
        ['silk','media/silk-road-crescent-lake-dunhuang.webp','Crescent Lake','Dunhuang'],
        ['family','media/chongqing-hongyadong-night.webp','Lanterns and the night market','Chongqing']
      ]
    ]
    let group = 0
    q('.shuffle').addEventListener('click', () => {
      group = (group + 1) % groups.length
      gallery.forEach((button,index) => {
        const [trip,src,alt,city] = groups[group][index]
        button.dataset.trip = trip
        button.setAttribute('aria-label','Explore '+city)
        const photo = button.querySelector('img')
        photo.src = src
        photo.alt = alt
        button.querySelector('span').firstChild.textContent = city+' '
        button.classList.remove('changing')
        requestAnimationFrame(() => requestAnimationFrame(() => button.classList.add('changing')))
      })
    })
  }
})()
