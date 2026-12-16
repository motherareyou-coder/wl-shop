/* Common furniture for these six local studies. The sample trip dialogs live in preview.js. */
(() => {
  const q = s => document.querySelector(s)
  const version = document.body.dataset.design
  const icons = {
    east: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
    out: '<path d="M5 19 19 5M5 5h14v14"/>',
    pin: '<path d="M20 10c0 5.6-8 12-8 12S4 15.6 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
    bag: '<path d="M4.5 7.6h15l1.2 13.2H3.3zM8.3 9.1V6.4a3.7 3.7 0 0 1 7.4 0v2.7"/>',
    menu: '<path d="M2 8h20M2 16h20"/>',
    close: '<path d="M5 5l14 14M5 19 19 5"/>',
    play: '<path fill="currentColor" stroke="none" d="M6 3.8v16.4L20 12z"/>',
    pause: '<path stroke-width="4.5" d="M8 5v14m8-14v14"/>',
    camera: '<path d="M3 7h4l1.7-3h6.6L17 7h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
    sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.7 1.7M18.3 18.3 20 20M4 20l1.7-1.7M18.3 5.7 20 4"/>'
  }
  const icon = name => '<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" data-i="'+name+'">'+(icons[name] || icons.east)+'</svg>'
  const marks = {
    c1: '<circle cx="28.8" cy="9" r="5.3" fill="#efd4a6"/><g stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"><path d="M1 28Q10 25 17 7Q22 20 28 22L35 16L43 28M1 33Q16 25 25 29T43 32M9 38Q15 34 21 35T36 37M12 28Q16 25 18 18Q21 23 25 24"/></g>',
    c2: '<path fill="#ffd953" d="M1 35 15 8h9L10 35Zm14 0L29 8h9L24 35Z"/>',
    e1: '<path d="M22 7c4-10 13-5 11 3 10-4 14 6 6 11 10 4 5 15-4 12 2 10-9 13-13 5-5 9-15 5-12-5C1 37-5 26 5 22-4 18 1 7 11 11 8 1 18-2 22 7Z" fill="currentColor"/><g stroke="#fff7e9" stroke-linecap="round" stroke-width="2.6" fill="none"><path d="M16 17v3m12-3v3m-14 5q8 10 16 0"/></g>',
    e2: '<path d="M5 6q8-4 17 3 9-7 17-3v30q-8-4-17 2-9-6-17-2ZM22 10v27M11 15q3 0 6 2m10 0q3-2 6-2" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round" fill="none"/>',
    f1: Array.from({length:12},(_,i)=>'<rect x="19.5" y="0" width="5" height="18" transform="rotate('+30*i+' 22 22)" fill="#ea442c"/>').join(''),
    f2: '<g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><circle cx="22" cy="22" r="19"/><ellipse cx="22" cy="22" rx="8.5" ry="19" transform="rotate(36 22 22)"/><path d="M6 11 38 33M4 26c12 1 21 7 25 14M16 4c6 7 16 14 24 14"/></g>'
  }
  const brand = '<a class="brand" href="#top" aria-label="iswink home"><svg viewBox="0 0 44 44" aria-hidden="true">'+marks[version]+'</svg><span>iswink</span></a>'
  const links = {
    c1: ['Our journeys','Local hosts','Private tours','Travel notes'],
    c2: ['Night walks','Local hosts','Private tours','Travel notes'],
    e1: ['Local experiences','Local hosts','Private trips','Travel notes'],
    e2: ['Neighbourhoods','Local hosts','Private trips','Travel notes'],
    f1: ['Destinations','Local hosts','Private trips','Travel notes'],
    f2: ['Journeys','Local hosts','Private trips','Travel notes']
  }[version]
  const shop = '<button class="shoplink" data-action="shop" aria-label="Travel shop">'+icon('bag')+'</button>'
  q('.sitehead').innerHTML = '<div class="headrow wrap">'+brand+
    '<nav id="nav" aria-label="Main"><a href="#discover">'+links[0]+'</a>'+
    '<button data-action="host">'+links[1]+'</button><button data-action="tour">'+links[2]+'</button>'+
    '<button data-action="train">'+links[3]+'</button><button class="mobile-shop" data-action="shop">Travel shop '+icon('bag')+'</button></nav>'+
    '<div class="head-actions">'+shop+'<button class="btn small" data-action="plan">Plan my trip '+icon('out')+'</button>'+
    '<button class="hamb" aria-label="Toggle menu" aria-expanded="false" aria-controls="nav">'+icon('menu')+icon('close')+'</button></div></div>'
  q('footer').innerHTML = '<div class="wrap foot">'+brand+'<p>Private journeys and local hosts in China</p>'+
    '<div><button data-action="full">Hosted trips</button><button data-action="shop">Travel shop '+icon('bag')+'</button><a href="#top">Back to top '+icon('out')+'</a></div></div>'
  q('dialog').innerHTML = '<button aria-label="Close" class="round dismiss">'+icon('close')+'</button><div class="inside"></div>'
  document.querySelectorAll('.stepper').forEach(el => {
    const label = el.dataset.label || 'scene'
    el.innerHTML = '<button class="round" aria-label="Previous '+label+'" data-shift="-1">'+icon('prev')+'</button><button class="round" aria-label="Next '+label+'" data-shift="1">'+icon('east')+'</button>'
  })
  document.querySelectorAll('i[data-i]').forEach(el => {el.outerHTML = icon(el.dataset.i)})
})()
