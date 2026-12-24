// 仅供 PC 评审。这里的用户、故事、档期和订单均为虚构示例。
const groups = [
	['map', '旅行规划', ['city', 'routes', 'itinerary', 'story', 'custom']],
	['people', '在地陪同', ['moments', 'hosts', 'host', 'enquiry', 'full']],
	['order', '订单服务', ['travel', 'preorder', 'add', 'payment', 'order']],
]

const pages = {
	city: {
		name: '目的地', status: '拟复用列表', path: '/case?categoryId=…',
		question: '成都值得玩几天？',
		focus: '从首页点成都，先给停留建议和两种玩法。用天数、同行人和节奏帮用户选择，攻略和当地人的分享放在后面。',
		boundary: '现有城市分类通向攻略。建议用同城线路承接旅行意向。暂无线路时，保留当地攻略和带城市的定制入口。',
		next: ['routes', 'moments', 'custom'],
		screen: {
			kind: 'feature', photo: 'park', location: 'People’s Park, Chengdu',
			kicker: 'Sichuan · China', title: 'A few days in <em>Chengdu</em>',
			copy: 'Spend three days exploring the city, or add two more for the hills and river views of Chongqing.',
			lines: ['3 days · Teahouses and food markets', '5 days · Pandas and a second city'],
			action: ['routes', 'Explore trip ideas'], alt: ['moments', 'Local stories'],
		},
	},
	routes: {
		name: '线路列表', status: '已有页面', path: '/case',
		question: '哪种玩法适合我们一家？',
		focus: '首屏用城市、天数、出游偏好做筛选。每条线路只说清去哪里、玩多久、最适合谁。私人定制、自由行可作为玩法筛选。',
		boundary: '保留现有筛选和排序，新增条件需核实数据。找不到合适线路时可带着条件询盘，回列表时保留选择。',
		next: ['itinerary', 'custom', 'city'],
		screen: {
			kind: 'gallery', kicker: 'Trip ideas · Sichuan', title: 'Ways to explore <em>Chengdu</em>',
			copy: 'Chengdu　 /　 Any length　 /　 All travel styles',
			cards: [
				['pandas', 'Chengdu to Chongqing', '5 days · Family trip', 'itinerary'],
				['park', 'A taste of Chengdu', '3 days · Food and culture'],
				['tea', 'Tea and quiet corners', '1 day · Easy walks'],
			],
			action: ['itinerary', 'See the family trip'], alt: ['custom', 'Plan my own'],
		},
	},
	itinerary: {
		name: '线路详情', status: '已有页面 · 待补关联', path: '/case/:id',
		question: '孩子想看熊猫，老人走得动吗？',
		focus: '先给五天路线、每天的节奏和能改的部分。右侧保留定制入口，往下读可以看另一家人怎样把第二天下午留给休息。',
		boundary: '先用相似案例解释为什么要改，再由案例带出参与的地陪。没有合适案例时，直接接行程、费用说明和定制入口。',
		next: ['story', 'custom', 'full'],
		screen: {
			kind: 'feature', photo: 'pandas', location: 'Chengdu, Sichuan',
			kicker: '5 days  /  Family trip', title: 'Chengdu to Chongqing <em>with kids</em>',
			copy: 'See the pandas early, slow down over tea and take the train to Chongqing. We can adjust each day to your pace.',
			lines: ['Days 1–3　 Chengdu · Pandas & parks', 'Days 4–5　 Chongqing · Riverside walks'],
			action: ['custom', 'Customise this trip'], alt: ['story', 'A family’s story'],
		},
	},
	story: {
		name: '旅行案例', status: '共用详情 · 待补关联', path: '/case/:id',
		question: '别人一家三代，是怎么安排的？',
		focus: '按原需求、调整过程、当天体验讲故事。下午的茶馆由谁挑、怎么照顾长辈，在这个段落再介绍当时陪同的 Mei。',
		boundary: '仅在有发布授权和明确服务关系时展示地陪。分享人和订单号都不能证明谁带了团。读完也可沿用同款行程。',
		next: ['host', 'itinerary', 'custom'],
		screen: {
			kind: 'feature', photo: 'tea', location: 'People’s Park, Chengdu',
			kicker: 'Family story  /  Day two', title: 'A slower afternoon <em>for everyone</em>',
			copy: '“After the pandas, the children still had energy. Grandpa needed a seat. Mei found a table in the shade where we could watch the park come to life.”',
			byline: 'Mei · Our host in Chengdu',
			action: ['host', 'Meet Mei'], alt: ['custom', 'Plan a similar trip'],
		},
	},
	custom: {
		name: '私人定制', status: '已有表单 · 待接来源', path: '/custom?journey=…#custom-form',
		question: '能直接从这条线路开始改吗？',
		focus: '带上线路和目的地，先问出发时间、同行人和最想改的地方。可勾选需要地陪，也可以只办旅行。最后说明由谁接洽、报价和签约。',
		boundary: '正式表单已有线路预填，详情按钮还要传入编号。没定日期的访客先走首页简短咨询，后续再补完整信息。',
		next: ['travel', 'full', 'itinerary'],
		screen: {
			kind: 'form', kicker: 'Private trip request', title: 'Make this trip <em>yours</em>',
			copy: 'Starting with the five-day Chengdu to Chongqing trip.',
			fields: [['Destination', 'Chengdu & Chongqing'], ['Start date', '12 April'], ['Travellers', '3 adults, 1 child'], ['Email', 'family@example.com']],
			note: 'Our priorities · Short walks and a quiet afternoon on day two.',
			action: ['travel/received', 'Request a plan'], alt: ['full', 'Include a local host'],
		},
	},
	moments: {
		name: '当地分享', status: '新增聚合提案', path: '城市分享区 → /staff/:id',
		question: '成都人平时带家人去哪儿？',
		focus: '先看这条旅行分享讲了什么，再看是谁发的。照片、地点和第一人称短文占主要位置，署名可进主页，原帖可点赞、评论。',
		boundary: '先用主页已有的个人动态。跨地陪按城市聚合需补数据和审核规则。在内容足够前，把分享放在城市页，不单开一级频道。',
		next: ['host', 'hosts', 'city'],
		screen: {
			kind: 'feature', photo: 'park', location: 'People’s Park, Chengdu',
			kicker: 'Local notes  /  Chengdu', title: 'My favourite table <em>under the trees</em>',
			copy: 'My dad can put his feet up while the kids count the boats. Come after lunch and bring a deck of cards.',
			byline: 'Mei · Chengdu',
			reply: 'Sam · Is there space for a stroller?',
			action: ['host', 'More from Mei'], alt: ['city', 'Explore Chengdu'],
		},
	},
	hosts: {
		name: '地陪列表', status: '已有页面', path: '/staff',
		question: '我已经有行程，想自己挑个人。',
		focus: '城市、语言优先。卡片用人物照、一句自我介绍和擅长体验帮助比较。用户可以直接找人，或请平台匹配。',
		boundary: '不把日期搜索结果写成有档期。没有匹配的人时保留需求交给平台。入驻入口放在列表尾部，避免和找人混淆。',
		next: ['host', 'enquiry', 'moments'],
		screen: {
			kind: 'gallery', kicker: 'Local hosts', title: 'Who will show you <em>around?</em>',
			copy: 'All cities　 /　 English　 /　 All interests',
			cards: [
				['mei', 'Mei · Chengdu', 'Family days & teahouses', 'host'],
				['jian', 'Jian · Beijing', 'History & hutong walks'],
				['lin', 'Lin · Dali', 'Markets & local crafts'],
				['chen', 'Chen · Shanghai', 'Architecture & city walks'],
			],
			action: ['host', 'Meet Mei'], alt: ['enquiry', 'Ask for a match'],
		},
	},
	host: {
		name: '地陪主页', status: '已有页面', path: '/staff/:id',
		question: '我愿意和 Mei 一起旅行吗？',
		focus: '先看到本人、服务城市、语言与陪同风格，再读她自己写的旅行动态。审核说明靠近询盘按钮，评价和服务经历有真实记录再展示。',
		boundary: '询问档期只表达偏好，确认前不承诺由她接单。已有行程可直接询盘，还没有行程也能从她的城市开始规划。',
		next: ['enquiry', 'moments', 'city'],
		screen: {
			kind: 'person', photo: 'mei', location: 'Chengdu, Sichuan',
			kicker: 'Chengdu  /  English & Mandarin', title: 'Hi, I’m <em>Mei</em>',
			copy: 'I plan gentle walks for families, with plenty of time for a cup of tea. Tell me who’s coming and what they love.',
			lines: ['Family days · Teahouses · Easy walks', 'Identity and profile checked by iswink'],
			action: ['enquiry', 'Ask about my dates'], alt: ['moments', 'My local notes'],
		},
	},
	enquiry: {
		name: '地陪询盘', status: '已有表单', path: '/companion?host=…#cp-form',
		question: '只需要半天陪同，要给哪些信息？',
		focus: '从个人页进入保留意向人选，从列表委托匹配则不预选。填写城市、日期、人数、语言和陪同需求，已订好的行程只补相关片段。',
		boundary: '提交时需登录，回到表单恢复草稿。由平台核实人选、档期和报价，如需换人先征求同意。无需购买旅行线路。',
		next: ['travel', 'hosts', 'host'],
		screen: {
			kind: 'form', kicker: 'Local host only', title: 'An afternoon in <em>Chengdu</em>',
			copy: 'We’ll check availability and confirm the price with you.',
			fields: [['Preferred host', 'Mei · To be confirmed'], ['City & dates', 'Chengdu · 13 April'], ['Group size', '4 travellers'], ['Language', 'English']],
			note: 'I have an itinerary · Please join us for tea after our panda visit.',
			action: ['travel/solo/received', 'Send host request'], alt: ['hosts', 'Browse hosts'],
		},
	},
	full: {
		name: '行程与地陪', status: '已有表单', path: '/full#full-form',
		question: '能一次说完旅行和陪同需求吗？',
		focus: '只填一次出行信息，再说希望哪些天有人陪同。提交前分开解释旅行社和平台各自负责的内容，一次发出两项需求。',
		boundary: '联合询盘已有。指定线路和地陪的自动带入仍待接入。已有预订单的用户从原单加选，避免重复发起整趟旅行。',
		next: ['travel', 'custom', 'preorder'],
		screen: {
			kind: 'form', kicker: 'Trip planning & local host', title: 'One request, <em>two services</em>',
			copy: 'A licensed agency plans your trip. iswink arranges your local host.',
			fields: [['Destination', 'Chengdu & Chongqing'], ['Start date', '12 April'], ['Travellers', '3 adults, 1 child'], ['Email', 'family@example.com']],
			note: 'Host request · English-speaking host for the afternoon of 13 April.',
			action: ['travel/full/received', 'Send my request'], alt: ['custom', 'Trip only'],
		},
	},
	travel: {
		name: '我的旅行', status: '已有列表与详情', path: '/user/my-travel',
		question: '需求发出后，谁在处理？',
		focus: '根据刚才提交的服务显示进度。列表优先给待处理事项，点进询盘看已填需求、下一步和已生成的预订单。',
		boundary: '已有旅行、地陪、预订单和正式订单四类记录。访客按原流程验证邮箱关联。示意跳到报价已生成的时刻，实际未报价时不显示预订单按钮。',
		next: ['preorder', 'order'],
		screen: {
			kind: 'record', kicker: 'My travel  /  Requests', title: 'Your proposal <em>is ready</em>',
			copy: 'Chengdu to Chongqing · 12–16 April · 4 travellers',
			lines: [['Your request', 'A slower family trip'], ['Trip plan', 'Proposal ready for review'], ['Next step', 'Review the itinerary and quote']],
			action: ['preorder', 'Review proposal'],
		},
	},
	preorder: {
		name: '预订单', status: '已有详情 · 加选为提案', path: '/user/preorder/:id',
		question: '方案合适，能只加一天下午吗？',
		focus: '先核对日程、费用和服务方。只在允许调整且尚无陪同的订单上显示加选，默认不勾选，原方案可直接确认。',
		boundary: '当前前台没有自助加选。提议从原单发起补充报价，待回复时保留原价和状态，用户同意新版后再按服务项处理。',
		next: ['add', 'payment', 'travel'],
		screen: {
			kind: 'record', kicker: 'Proposal  /  Ready to review', title: 'Your five days in <em>China</em>',
			copy: 'Chengdu to Chongqing · 12–16 April · 4 travellers',
			lines: [['Trip · Licensed agency', 'CNY 12,800 · Pay the agency directly'], ['Day 2 · 13 April', 'Pandas in the morning, afternoon free'], ['Local host · Optional', 'No host included']],
			action: ['payment', 'Confirm trip only'], alt: ['add', 'Add a local host'],
		},
	},
	add: {
		name: '加选地陪', status: '新增操作提案', path: '预订单内展开',
		question: '能沿用原来的日期和人数吗？',
		focus: '从预订单侧边展开，带入城市、同行人和空闲时段。选择具体半天、语言和意向地陪，也可以交给平台推荐。',
		boundary: '提交只申请补充报价，保留原方案。无档期先协商替代人选，取消加选可回原单。示意可继续查看平台回复后的新报价。',
		next: ['preorder/pending', 'preorder'],
		screen: {
			kind: 'form', kicker: 'Your proposal  /  Optional service', title: 'Add a host for <em>day two</em>',
			copy: 'Your original itinerary stays in place while we check availability.',
			fields: [['City', 'Chengdu'], ['When', '13 April · Afternoon'], ['Preferred host', 'Mei · If available'], ['Group & language', '4 travellers · English']],
			note: 'Request a separate quote for tea and a short walk in People’s Park.',
			action: ['preorder/pending', 'Request a quote'], alt: ['preorder', 'Keep trip only'],
		},
	},
	payment: {
		name: '分项付款', status: '旅行社收款指引提案', path: '原订单内查看旅行社付款指引',
		question: '这笔钱付给谁，出了问题找谁？',
		focus: '先显示服务方、金额和合同信息。旅行费用按旅行社合同直接支付，地陪费用按平台的可支付服务项处理。各自显示状态。',
		boundary: '仅订旅行时，付款指引留在原订单内。核对签约旅行社和付款条件，按合同直接付款。确认后可查正式订单。',
		next: ['order', 'preorder'],
		screen: {
			kind: 'record', kicker: 'Payment instructions  /  Trip only', title: 'Pay your <em>travel agency</em>',
			copy: 'Review the agency’s contract and insurance details before paying.',
			lines: [['Trip balance', 'CNY 12,800'], ['Pay directly to', 'The agency named in your contract'], ['Payment instructions', 'Follow the terms in your contract']],
			action: ['order', 'View trip details'],
		},
	},
	order: {
		name: '正式订单', status: '已有详情 · 待补售后入口', path: '/user/travel-order/:id',
		question: '明天在哪集合，临时有变找谁？',
		focus: '出发前优先给最近安排、集合时间、联系人。旅行变更联系签约旅行社，地陪协调找平台。投诉入口按服务项保留订单上下文。',
		boundary: '旅行社投诉由平台受理，核实后按适用规则处理补偿。行程结束可评价和投稿，私人分享链接只含必要日程。',
		next: ['travel', 'story'],
		screen: {
			kind: 'record', kicker: 'My travel  /  Confirmed trip', title: 'Tomorrow in <em>Chengdu</em>',
			copy: '13 April · Day two of your family trip',
			lines: [['08:00 · Panda visit', 'Meet in the hotel lobby'], ['Afternoon', 'Free time in Chengdu'], ['Trip changes', 'Contact your travel agency']],
			action: ['travel', 'Back to my travel'],
		},
	},
}

const photos = {
	pandas: ['../../homepage-concepts/media/chengdu-panda-cubs.webp', 'Two giant panda cubs'],
	tea: ['../../../../assets/images/iswink/chengdu-tea.webp', 'Tea under the trees in Chengdu'],
	park: ['../../homepage-concepts/media/chengdu-park-teahouse.webp', 'A park teahouse in Chengdu'],
}

const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`
const people = name => `<span aria-hidden="true" class="portrait ${name}"></span>`
const photo = id => photos[id] ? `<img src="${photos[id][0]}" alt="${photos[id][1]}">` : people(id)
const link = ([id, label], style = '') => `<a class="${style}" href="#${id}">${label}${icon('arrow')}</a>`
const names = {'preorder/pending': '等待报价', 'preorder/revised': '查看新报价', 'preorder/solo': '地陪预订单', 'preorder/full': '合并方案'}
const actionName = target => names[target] || pages[target.split('/')[0]].name

// 按来路保留独立地陪、联合询盘和后续加选三种场景。状态只写在地址栏，方便单独评审。
function scenario(id, mode, received) {
	const page = pages[id]
	const screen = {...page.screen}
	const result = {...page, screen}
	if (id === 'enquiry' && mode === 'match') {
		result.path = '/companion#cp-form'
		screen.fields = [['Preferred host', 'Please match me'], ...screen.fields.slice(1)]
	}
	if (id === 'travel' && mode === 'solo') {
		result.path = '/user/escort/:id'
		result.focus = '先显示平台在核实哪项陪同需求。报价准备好后可看人选、时段和费用，无需另开旅行询盘。'
		result.boundary = '人选未落实时说明平台仍在核实。如需更换人选，在用户同意前不确认。'
		screen.copy = 'Local host only · Chengdu · 13 April · 4 travellers'
		screen.lines = [['Your request', 'English-speaking host · Afternoon'], ['Host service', 'Quote ready for review'], ['Next step', 'Check the host, time and fee']]
	}
	if (id === 'travel' && mode === 'full') {
		screen.lines = [['Trip request', 'Chengdu & Chongqing · 5 days'], ['Local host request', 'Chengdu · 13 April'], ['Next step', 'Review both service items']]
	}
	if (id === 'travel' && received) {
		const solo = mode === 'solo'
		result.status = '提交回执提案'
		result.question = '已经收到我的需求了吗？'
		result.focus = solo
			? '平台先核实陪同时段和人选，通过地陪询盘可查看进度。此时不承诺档期，不产生待付款项。'
			: '明确已收到需求，说明顾问会通过邮件联系。访客可按现有流程验证邮箱关联记录，无需再次提交。'
		result.boundary = '预订单生成后再给出查看入口。下方可切换到收到报价后的场景。'
		result.next = [mode ? 'travel/' + mode : 'travel']
		screen.kicker = 'Request received'
		screen.title = 'We’ve received <em>your request</em>'
		screen.lines = [
			['Service', solo ? 'Local host only' : mode === 'full' ? 'Trip and local host' : 'Trip planning'],
			['Status', 'Awaiting review'],
			['Next step', solo ? 'iswink will check host availability' : 'Your planner will contact you by email'],
		]
		screen.action = null
	}
	if (id === 'preorder' && mode === 'pending') {
		result.status = '加选后 · 等待报价提案'
		result.question = '地陪还没确认，原方案会变吗？'
		result.focus = '原行程和价格仍可查阅。新请求显示正在核实档期，不出现地陪费用或付款按钮，避免用户重复提交。'
		result.boundary = '若人选无档期，平台先沟通替代方案。点下方“查看新报价”可预览档期核实后的状态。'
		result.next = ['preorder/revised', 'preorder']
		screen.kicker = 'Proposal  /  Host request received'
		screen.title = 'Checking <em>availability</em>'
		screen.lines = [['Original trip', 'CNY 12,800 · Unchanged'], ['13 April · Afternoon', 'Mei requested · Awaiting confirmation'], ['Local host fee', 'Quote pending']]
		screen.copy = 'We’ll contact you before making any changes to your trip.'
		screen.action = null
		screen.alt = ['preorder', 'View original trip']
	} else if (id === 'preorder' && mode) {
		result.status = mode === 'revised' ? '加选后 · 报价示意' : '已有详情 · 分项展示'
		result.question = mode === 'solo' ? '只订陪同，怎么确认服务？' : '加上地陪，哪些费用变了？'
		result.focus = mode === 'solo'
			? '只核对陪同服务的日期、地点、时长、人选和平台报价。确认人选和服务范围后再付款。'
			: '把旅行社原报价和平台陪同费分成两行。注明服务日期、人选和状态。用户核对两部分后再决定是否接受报价。'
		result.boundary = '此处示意平台已核实档期并回复报价。未收到回复时先展示待确认状态，不允许提前支付未确认的费用。'
		result.next = ['payment', 'travel']
		screen.kicker = 'Proposal  /  Host availability confirmed'
		screen.title = mode === 'solo' ? 'Your afternoon <em>with Mei</em>' : 'Your trip <em>with Mei</em>'
		screen.copy = mode === 'solo' ? 'Chengdu · 13 April · 4 travellers' : screen.copy
		screen.lines = [
			...(mode === 'solo' ? [] : [['Trip · Licensed agency', 'CNY 12,800 · Pay the agency directly']]),
			['13 April · 14:00–17:00', 'Tea and a walk with Mei · Chengdu'],
			['Local host · iswink', 'CNY 480 · Separate host fee'],
		]
		screen.action = ['payment', 'Confirm proposal']
		screen.alt = null
	}
	if (id === 'payment' && mode) {
		result.status = '已有支付页 · 分项展示'
		result.path = '/user/payment/:lineId?preOrderId=…'
		result.boundary = '平台只处理允许支付的服务项，支付处理中先核对结果。示意可继续查看支付成功且已生成正式订单的状态。'
		if (mode === 'solo') result.focus = '此处只列平台安排的陪同时段、人选和费用。付款前可检查服务项，若日期或金额有误，可联系平台核实。'
		screen.kicker = 'Payment instructions  /  Local host'
		screen.title = 'Your <em>host fee</em>'
		screen.copy = 'Mei in Chengdu · 13 April · 14:00–17:00'
		screen.lines = [
			...(mode === 'solo' ? [] : [['Trip · Travel agency', 'CNY 12,800 · Pay the agency directly']]),
			['Local host · iswink', 'CNY 480 · Ready for payment'],
			['Payment support', 'Contact iswink about the host fee'],
		]
		screen.action = ['order', 'Pay host fee']
	}
	if (id === 'order' && mode) {
		screen.copy = '13 April · Your local host is Mei'
		screen.lines = [
			...(mode === 'solo' ? [] : [['08:00 · Panda visit', 'Meet in the hotel lobby']]),
			['14:00 · Meet Mei', 'People’s Park · East entrance'],
			['Local host support', 'Contact iswink'],
		]
		if (mode === 'solo') {
			result.focus = '只显示陪同约定、集合地点、时间和平台联系入口。人选临时有变时由平台协调，提前告知用户并确认调整。'
			result.boundary = '服务结束后可评价地陪。如需反馈问题，保留本次订单信息，交给平台跟进。'
			result.next = ['travel', 'host']
		}
	}
	// 同一个询盘可有多个来源，保留下一个场景的类别。
	function target(key) {
		if (key.includes('/')) return key
		if (id === 'hosts' && key === 'enquiry') return 'enquiry/match'
		if (id === 'enquiry' && key === 'travel') return 'travel/solo'
		if (id === 'full' && (key === 'travel' || key === 'preorder')) return key + '/full'
		if (mode && mode !== 'pending' && ['travel', 'preorder', 'payment', 'order'].includes(key)) return key + '/' + mode
		return key
	}
	result.next = result.next.map(target)
	for (const key of ['action', 'alt']) {
		if (screen[key]) screen[key] = [target(screen[key][0]), screen[key][1]]
	}
	return result
}

function renderScreen(data) {
	const {kind, title, kicker, copy, lines, byline, fields, note, cards, location, action, alt} = data
	const picture = data.photo ? `<div class="visual">${photo(data.photo)}<span class="location">${icon('pin')}${location}</span></div>` : ''
	let detail = ''
	if (kind === 'gallery') {
		detail = `<div class="gallery">${cards.map(([key, name, caption, url]) => {
			const content = `${photo(key)}<b>${name}</b><small>${caption}</small>`
			return url ? `<a href="#${url}">${content}</a>` : `<div>${content}</div>`
		}).join('')}</div>`
	} else if (kind === 'form') {
		detail = `<dl class="fields">${fields.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl><p class="note">${note}</p>`
	} else if (kind === 'record') {
		detail = `<dl class="bill">${lines.map(([item, value]) => `<div><dt>${item}</dt><dd>${value}</dd></div>`).join('')}</dl>`
	} else if (byline) {
		detail = `<a class="byline" href="#host">${people('mei')}${byline}</a>`
		if (data.reply) detail += `<p class="reply">${data.reply}</p>`
	} else {
		detail = `<div class="days">${lines.map(line => `<div>${line}</div>`).join('')}</div>`
	}
	return `<article class="mock ${kind}">${picture}
		<div class="content">
			<div class="kicker">${kicker}</div>
			<h2>${title}</h2>
			<p>${copy}</p>
			${detail}
		${action || alt ? `<div class="actions">${action ? link(action, 'primary') : ''}${alt ? link(alt, 'secondary') : ''}</div>` : ''}
		</div>
	</article>`
}

const nav = document.querySelector('#directory')
const stage = document.querySelector('#stage')
const ids = groups.flatMap(group => group[2])
nav.innerHTML = groups.map(([symbol, label, keys]) => `<div class="group">
	<div>${icon(symbol)}${label}</div>
	${keys.map(key => `<a href="#${key}">${pages[key].name}</a>`).join('')}
</div>`).join('')

function render() {
	const [key, suffix, state] = location.hash.slice(1).split('/')
	if (key === 'sequence' && stage.dataset.page) return
	const id = ids.includes(key) ? key : 'itinerary'
	const modes = id === 'enquiry' ? ['match'] : ['travel', 'preorder', 'payment', 'order'].includes(id) ? ['full', 'solo', 'revised'] : []
	if (id === 'preorder') modes.push('pending')
	const received = id === 'travel' && (suffix === 'received' || state === 'received')
	const page = scenario(id, modes.includes(suffix) ? suffix : '', received)
	const position = String(ids.indexOf(id) + 1).padStart(2, '0')
	const focusStage = stage.contains(document.activeElement)
	document.title = page.name + ' · PC 页面规划 | iswink'
	stage.dataset.page = id
	for (const element of nav.querySelectorAll('a')) {
		if (element.hash === '#' + id) element.setAttribute('aria-current', 'page')
		else element.removeAttribute('aria-current')
	}
	document.querySelector('#screen').innerHTML = renderScreen(page.screen)
	document.querySelector('#notes').innerHTML = `
		<div class="caption"><span>${position}</span><strong>${page.name}</strong><small>${page.status}</small></div>
		<h2>${page.question}</h2>
		<p>${page.focus}</p>
		<p>${page.boundary}</p>
		<div class="next"><span>接着看</span>${page.next.map(key => link([key, received ? '收到报价后' : actionName(key)])).join('')}</div>
		<div class="path">${page.path}</div>`
	if (focusStage) stage.focus({preventScroll: true})
	if (key !== 'sequence' && nav.getBoundingClientRect().top < 0) nav.scrollIntoView({block: 'start'})
}

window.addEventListener('hashchange', render)
render()
