// English example content for local design review only. No production data writes.
const assets = {
  wall:'media/wall.webp', river:'media/river.webp', scroll:'media/scroll.webp',
  mist:'media/jade-mist.webp', wuzhen:'media/jade-canal.webp',
  city:'../media/shanghai-lujiazui-skyline-dusk.webp', tea:'../media/chengdu-tea.webp',
  hosts:'../round2/e2-beijing.webp', people:'media/people.webp',
  w:'media/mark.svg', light:'media/mark-on-dark.svg',
  guilin:'../media/guilin-li-river-bend.webp', beijing:'../media/beijing-great-wall-mountains.webp',
  sanya:'media/sanya-palm-beach-boat.webp', chengdu:'../media/chengdu-panda-cubs.webp',
  silk:'../media/silk-road-crescent-lake-dunhuang.webp', yunnan:'../media/yunnan-lijiang-old-town.webp',
  tibet:'media/tibet-lhasa-potala-palace.webp', gardens:'media/jiangnan-suzhou-garden-pavilion.webp',
  xian:'../media/xian-terracotta-army-pit.webp', peaks:'../media/zhangjiajie-sandstone-pillars.webp',
  chongqing:'../media/chongqing-hongyadong-night.webp', train:'../media/china-high-speed-train.webp',
  canal:'../media/jiangnan-wuzhen-canal-night.webp', alley:'../media/beijing-hutong-red-lanterns.webp',
  shanghai:'../media/shanghai-wukang-road-lane-house.webp', palace:'../media/beijing-forbidden-city.webp'
}
const jadeHeading='Your China trip,<br><em>your way.</em>'
const teaScene=['tea','People’s Park · Chengdu','Two people having tea at a table in Chengdu']
const teaIntro='Share a table in a Chengdu teahouse with someone who knows the neighbourhood.'
const laneScene=['hosts','The hutongs · Beijing','A photographer with a bicycle in a Beijing hutong']
const laneIntro='Explore Beijing’s hutongs with a local photographer who knows the quiet lanes.'
const designs = {
  gold: {
    first:['wall','Great Wall · Beijing','A watchtower on the Great Wall in the morning light'],
    second:['city','The Bund · Shanghai','Shanghai skyline reflected in the Huangpu River at dusk'],
    hostIntro:'Walk the Bund at dusk or plan an anniversary dinner with a Shanghai local.',
    heading:'Private China tours,<br><em>designed for you.</em>'
  },
  jade: {
    first:['river','Li River · Guilin','A raft on the Li River under green karst hills'],
    second:teaScene,hostIntro:teaIntro,heading:jadeHeading
  },
  mist: {
    family:'jade',
    first:['mist','Li River · Guilin','A bamboo raft crossing the Li River below misty limestone peaks'],
    second:teaScene,hostIntro:teaIntro,heading:jadeHeading
  },
  canal: {
    family:'jade',
    first:['wuzhen','Wuzhen · Zhejiang','A wooden boat heading towards a stone bridge in the quiet canals of Wuzhen'],
    second:laneScene,hostIntro:laneIntro,heading:jadeHeading
  },
  print: {
    first:['scroll','A journey in ink','An illustrated pagoda above the mountains and a red sail on a river'],
    second:laneScene,hostIntro:laneIntro,
    heading:'A private journey<br><em>through China.</em>'
  }
}
const benefits = [
  ['temple','Local travel partners','Plan with people who know the routes, the neighbourhoods and the best times to visit.'],
  ['route','Personal travel designer','Work one-to-one with a planner to fit your dates, budget and interests into a single route.'],
  ['headset','Support along the way','Get help with transfers, check-ins and changes to your itinerary while you travel.']
]
const styles = [
  ['case','Business travel','Meetings & transfers'],
  ['family','Family travel','Days at a gentler pace'],
  ['culture','Cultural trips','History & traditions'],
  ['camera','Themed trips','Food, photos & more']
]
const chats = [
  {icon:'heart',name:'Romantic moments',hint:'Anniversaries & proposals',chat:[
    'We’ll be in Shanghai for our anniversary.',
    'Could someone help me plan a surprise dinner?',
    'Of course. Would you like a view of the river or a quiet courtyard?',
    'A local host can arrange flowers, meet the photographer and guide you to dinner.'
  ]},
  {icon:'case',name:'Business visits',hint:'Meetings & events',chat:[
    'I have two meetings in Beijing on Tuesday.',
    'I need help getting between venues.',
    'Where is the first meeting, and when does it finish?',
    'We can plan a pickup, allow time for traffic and arrange a host to meet you in the lobby.'
  ]},
  {icon:'temple',name:'Cultural walks',hint:'History & local life',chat:[
    'I’m staying near the Drum Tower.',
    'Could I explore the hutongs with someone from the area?',
    'Yes. We can start at a neighbourhood breakfast stall.',
    'Your host can walk with you to the lakes, stopping at a small tea shop along the way.'
  ]},
  {icon:'spark',name:'Special experiences',hint:'Personal occasions',chat:[
    'My mother has always wanted to try indigo dyeing.',
    'Can we do that in Dali?',
    'Let’s make a morning of it in a village outside Dali.',
    'We can ask a local host to arrange a workshop and help you chat with the maker.'
  ]}
]
const team = [
  ['Xiaowen Wang','Travel companion','Shanghai','English & Japanese','City walks, special occasions and helping international visitors settle into Shanghai.'],
  ['Siyuan Chen','Cultural guide','Beijing','Heritage & crafts','Courtyard architecture, neighbourhood stories and quiet lanes around the Drum Tower.'],
  ['Yating Lin','Experience planner','Chengdu','Food & local life','Family celebrations and relaxed days around Chengdu’s markets and teahouses.'],
  ['Minghui Zhang','Business host','Shanghai','Meetings & events','Organising arrivals, meeting logistics and city visits between appointments.']
]
const packages = [
  {icon:'route',name:'Custom itinerary',desc:'A private route for your own group.',action:'Customize my trip',steps:[
    ['Share your ideas','Tell us your dates, destination and how you like to travel.'],
    ['Meet your planner','Discuss your priorities and a comfortable budget.'],
    ['Refine the itinerary','Review a day-by-day plan and adjust the details.'],
    ['Set off','Take your route, timings and booking notes with you.']
  ]},
  {icon:'person',name:'Companion only',desc:'A local host for the time you choose.',action:'Find a companion',steps:[
    ['Choose a meeting place','Share your city, dates and when you’re free.'],
    ['Tell us what you need','Select a language, interests and any special requests.'],
    ['Review the match','Read the host profile and agree on arrangements.'],
    ['Meet your host','Spend a few hours or a whole day together.']
  ]},
  {icon:'sun',name:'Full service',desc:'Trip planning and local company together.',action:'Plan both services',steps:[
    ['Describe the trip','Share dates, interests and where you’d like company.'],
    ['Outline your route','Choose places to explore privately or with a local.'],
    ['Confirm hosts and timing','Review the itinerary, host profiles and quote together.'],
    ['Travel with support','Your local hosts join you at the agreed stops.']
  ]}
]
const processSteps = [
  ['Share your ideas','Start with your dates, group size and a place you’d like to see.'],
  ['Meet your planner','Talk through your budget, priorities and preferred pace.'],
  ['Confirm your route','Refine the daily plan and check the quote before booking.'],
  ['Travel in China','Follow your itinerary and meet your local hosts along the way.']
]
const assurances = [
  ['shield','Travel partners','Review who will arrange your trip.'],
  ['wallet','Clear pricing','See what’s included before booking.'],
  ['headset','On-trip support','Know who to reach during your stay.'],
  ['calendar','Change options','Check the terms for each booking.']
]
const faqs = [
  ['How much does a private trip to China cost?','Your dates, hotels, route and group size shape the price. The initial planning consultation is free. Ask your planner for an itemised quote including transport, guides and activities.'],
  ['Will we be travelling with other groups?','A private itinerary is arranged for your party. If an activity involves a shared boat, train or workshop, you can ask about private alternatives before booking.'],
  ['Can I change my itinerary?','You can refine the route with your planner. If a booking has already been made, check what changes are available and any costs before you confirm.'],
  ['How long does planning take?','It depends on the number of stops and any special arrangements. Share your travel dates and your planner can suggest when to expect a first draft.'],
  ['What does a travel companion do?','A local host can help you find your way, order food, explore a neighbourhood or arrange a special occasion. Ask separately about a licensed guide or professional interpreter.'],
  ['Who can help if something changes while I’m away?','Before you leave, ask your planner to confirm your local contact, meeting points and the best way to reach each provider.'],
  ['Which destinations can I choose?','Start with Beijing, Shanghai, Guilin or Chengdu, or combine cities with time in Yunnan and the water towns. You can also suggest a place in your request.'],
  ['What happens to my personal information?','This design preview keeps your entries only in this open page. It does not send enquiries, create an account or save your contact information.']
]
// image, card title, duration, party or region, trip description, three stops
const trips = [
  ['guilin','Guilin & Yangshuo',4,'2–6 travellers','Follow the Li River between limestone hills and spend an afternoon on quiet country lanes.',['Lakeside walks in Guilin','A boat trip towards Xingping','Cycling in Yangshuo']],
  ['beijing','Beijing for the first time',5,'2–6 travellers','See the palace, the Great Wall and the old lanes of the capital with time between the big sights.',['Forbidden City courtyards','A morning on the Great Wall','Hutongs around the Drum Tower']],
  ['sanya','Sanya & Wanning',7,'2 travellers','Pair a quiet beach stay with small fishing villages and a drive up the Hainan coast.',['A slow start in Sanya','The bays around Lingshui','Coastal walks in Wanning']],
  ['chengdu','Chengdu & Chongqing',5,'Family trip','A family route from the panda base and park teahouses to Chongqing’s riverside.',['Chengdu panda base','Tea in People’s Park','Chongqing by night']],
  ['silk','The Silk Road',12,'Xi’an to Dunhuang','From the ancient capital to the dunes of Dunhuang, with time for the caves and desert forts.',['Terracotta Army in Xi’an','The colours of Zhangye','Crescent Lake and Mogao Caves']],
  ['yunnan','A slower Yunnan',8,'Kunming · Dali · Lijiang','Explore Dali’s workshops, quiet lakeside villages and the old lanes beneath the mountains.',['Kunming’s flower markets','Dyeing cloth near Dali','Old town lanes in Lijiang']],
  ['tibet','Lhasa & Nyingchi',10,'Tibet','A slower route from the rooms and courtyards of Lhasa to the forested valleys of Nyingchi.',['Time to settle into Lhasa','The Potala Palace','River valleys in Nyingchi']],
  ['gardens','Jiangnan water towns',6,'Suzhou · Wuzhen · Hangzhou','A few days of classical gardens, quiet canals and the tea hills beside West Lake.',['The gardens of Suzhou','Wuzhen’s canals at dusk','Tea villages near Hangzhou']],
  ['shanghai','Shanghai city break',3,'Shanghai · Zhujiajiao','Discover the Bund, lane houses under plane trees and a canal town close to the city.',['The Bund at dusk','Wukang Road','The canals of Zhujiajiao']],
  ['peaks','Zhangjiajie & Fenghuang',4,'Hunan','Forest trails, mountain viewpoints and an evening walk by the river in Fenghuang.',['Zhangjiajie Forest Park','Mountain viewpoints','Old Fenghuang by night']],
  ['xian','Ancient Xi’an',3,'Shaanxi','Meet the Terracotta Warriors and take a slow walk along the walls of the old capital.',['The old city wall','Terracotta Army','Markets and courtyard houses']],
  ['train','Beijing to Shanghai',6,'High-speed rail','Connect two very different cities with a high-speed rail journey.',['Beijing’s imperial sights','Train to Shanghai','A walk on the Bund']]
]
const tips = [
  ['train','Taking your first train in China','Confirm the station on your ticket, especially in cities with several terminals. Keep the station name in Chinese handy, and leave time to find your platform.'],
  ['alley','Planning a morning in Beijing','If you start near the Drum Tower, walk through the lanes before making your way to Shichahai. Leave a little extra time for breakfast or a cup of tea.'],
  ['canal','An evening in a water town','Leave a night open in Wuzhen. First trace the canal in daylight, then cross the bridges again when the lanterns come on.'],
  ['palace','Before you go','Tell your planner about dietary needs, walking distances and fixed dates early. Keep an offline copy of your itinerary, hotel names and meeting points.']
]
