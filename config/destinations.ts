/**
 * 目的地卡片（/custom 表单上方、/full 右栏）：照片 + 名称 + 对应的示例行程。
 * match 是在行程库里查找对应示例行程的标题关键词（不写死行程编号，后台增删行程不会留下死链）；
 * 没有示例行程的目的地只显示名称和照片，不显示天数和价格。
 * 同一份配置还用来给行程页 / 攻略页配互链：按标题判断内容属于哪个目的地。
 */
export interface Destination {
	key: string
	/** 英文名称（也用于按标题判断归属） */
	name: string
	/** 名称之外同样能认出这个目的地的写法，如 Great Wall → 北京 */
	aliases?: string[]
	/** 标题里含有其中任意一个关键词的行程，优先作为这个目的地卡片上的示例行程（按列表顺序取第一条） */
	match: string[]
}

// 数组顺序 = /custom 目的地卡的顺序；判断「标题属于哪个目的地」时也是按这个顺序取第一个命中的
export const destinations: Destination[] = [
	{ key: 'beijing', name: 'Beijing', aliases: ['Great Wall', 'Forbidden City', 'Hutong'], match: ['Beijing First-Timer', 'Great Wall'] },
	{ key: 'xian', name: 'Xi\'an', aliases: ['Terracotta'], match: ['Xi\'an City Break', 'Terracotta'] },
	{ key: 'chengdu', name: 'Chengdu', aliases: ['Panda'], match: ['Chengdu'] },
	{ key: 'chongqing', name: 'Chongqing', match: ['Chongqing City Break'] },
	{ key: 'zhangjiajie', name: 'Zhangjiajie', aliases: ['Fenghuang'], match: ['Zhangjiajie'] },
	{ key: 'guilin', name: 'Guilin', aliases: ['Yangshuo', 'Li River'], match: ['Guilin and Yangshuo'] },
	{ key: 'yunnan', name: 'Yunnan', aliases: ['Dali', 'Lijiang', 'Kunming', 'Shaxi'], match: ['Yunnan ·'] },
	{ key: 'tibet', name: 'Tibet', aliases: ['Lhasa'], match: ['Tibet'] },
	{ key: 'silkroad', name: 'Silk Road', aliases: ['Dunhuang', 'Zhangye', 'Mogao'], match: ['Silk Road'] },
	{ key: 'harbin', name: 'Harbin', match: ['Harbin'] },
	{ key: 'shanghai', name: 'Shanghai', aliases: ['Bund', 'Zhujiajiao'], match: ['Shanghai City Break'] },
	{ key: 'hangzhou', name: 'Hangzhou', aliases: ['Suzhou', 'Jiangnan', 'Wuzhen', 'West Lake'], match: ['Jiangnan'] },
	{ key: 'hainan', name: 'Hainan', aliases: ['Sanya', 'Wanning'], match: ['Honeymoon'] },
]

/**
 * 标题属于哪个目的地；看不出来时返回 undefined。
 * 一条内容可能提到两个目的地（如 "Silk Road · Xi'an to Dunhuang"、"Chengdu and Chongqing"）：
 * 以标题里最先出现的那个为准，出现位置相同时取字数更多的（更具体的）那个
 */
export function destinationOfTitle(title: string): Destination | undefined {
	const text = String(title || '')
	let best: Destination | undefined
	let bestIndex = Number.POSITIVE_INFINITY
	let bestLength = 0
	for (const d of destinations) {
		for (const word of [d.name, ...(d.aliases || [])]) {
			const index = text.indexOf(word)
			if (index === -1)
				continue
			if (index < bestIndex || (index === bestIndex && word.length > bestLength)) {
				best = d
				bestIndex = index
				bestLength = word.length
			}
		}
	}
	return best
}

/** 照片存放在自家对象存储（大图地址，卡片按需加载同名的小图），alt 描述图片内容 */
export const destinationPhotos: Array<{ key: string, photo: string, alt: string }> = [
	/* PHOTO_ROWS_START */
	{ key: 'beijing', photo: 'https://img.iswink.com/trips/beijing-great-wall-mountains-1600.jpg', alt: 'The Great Wall winding over green mountains near Beijing' },
	{ key: 'xian', photo: 'https://img.iswink.com/trips/xian-terracotta-army-pit-1600.jpg', alt: 'Wide view of Pit 1 at the Terracotta Army near Xi\'an, ranks of warriors between earthen ramps' },
	{ key: 'chengdu', photo: 'https://img.iswink.com/trips/chengdu-panda-cubs-1600.jpg', alt: 'Two young giant pandas lying on a wooden platform in Chengdu' },
	{ key: 'chongqing', photo: 'https://img.iswink.com/trips/chongqing-hongyadong-night-1600.jpg', alt: 'The stilt-house complex of Hongya Cave in Chongqing lit up at night, with a skyscraper behind' },
	{ key: 'zhangjiajie', photo: 'https://img.iswink.com/trips/zhangjiajie-sandstone-pillars-1600.jpg', alt: 'Tall sandstone pillars of Zhangjiajie against misty, layered peaks' },
	{ key: 'guilin', photo: 'https://img.iswink.com/trips/guilin-li-river-bend-1600.jpg', alt: 'Aerial view of a bend in the Li River between karst peaks at sunset' },
	{ key: 'yunnan', photo: 'https://img.iswink.com/trips/yunnan-lijiang-old-town-1600.jpg', alt: 'Rooftops of Lijiang old town with Jade Dragon Snow Mountain behind' },
	{ key: 'tibet', photo: 'https://img.iswink.com/trips/tibet-lhasa-potala-palace-1600.jpg', alt: 'The Potala Palace in Lhasa under a deep blue sky' },
	{ key: 'silkroad', photo: 'https://img.iswink.com/trips/silk-road-crescent-lake-dunhuang-1600.jpg', alt: 'Aerial view of Crescent Moon Lake and its pavilions in the dunes at Dunhuang' },
	{ key: 'harbin', photo: 'https://img.iswink.com/dest/harbin-ice-sculptures-1600.jpg', alt: 'Ice sculptures and a Ferris wheel at sunset at the Harbin Ice Festival' },
	{ key: 'shanghai', photo: 'https://img.iswink.com/trips/shanghai-wukang-road-lane-house-1600.jpg', alt: 'A brick lane-house corner under plane trees on Wukang Road in the former French Concession, Shanghai' },
	{ key: 'hangzhou', photo: 'https://img.iswink.com/trips/jiangnan-hangzhou-west-lake-1600.jpg', alt: 'Tour boat on West Lake in Hangzhou with Leifeng Pagoda in the mist' },
	{ key: 'hainan', photo: 'https://img.iswink.com/trips/sanya-palm-beach-boat-1600.jpg', alt: 'Fishing boat on a palm-lined beach with the Sanya skyline behind' },
	/* PHOTO_ROWS_END */
]

/** 导航里主题类二级分类 → 对应的示例行程：按行程的出行场景（type）或定制类型（serviceType）取 */
const themeTripRules: Array<{ categories: string[], match: (trip: any) => boolean }> = [
	{ categories: ['private custom trips'], match: trip => trip.serviceType === 'trip' },
	{ categories: ['business travel'], match: trip => trip.type === 'business' || trip.type === 'team' },
	{ categories: ['full service'], match: trip => trip.serviceType === 'full' },
	{ categories: ['honeymoon'], match: trip => trip.type === 'romantic' },
	{ categories: ['cultural deep dives'], match: trip => trip.type === 'culture' },
	{ categories: ['family travel'], match: trip => trip.type === 'family' },
	{ categories: ['food trips'], match: trip => /\bfood\b/i.test(String(trip.title || '')) },
]

/**
 * 导航某个二级分类下要展示的示例行程（三级缩略图，攻略不满时补位）：
 * 目的地分类先放「标题里最先出现的地名就是这里」的行程，再放标题里顺带提到这里的行程
 * （如 Chengdu and Chongqing 也会出现在重庆下）；主题分类按 themeTripRules。
 * 保持行程库原来的顺序（置顶在前、最新在后）；认不出的分类返回空数组
 */
export function tripsForCategory(categoryName: string, trips: any[], limit = 5): any[] {
	const name = String(categoryName || '').trim().toLowerCase()
	if (!name || limit <= 0)
		return []
	const list = Array.isArray(trips) ? trips : []
	const destination = destinations.find(d =>
		[d.name, ...(d.aliases || [])].some(word => name === word.toLowerCase() || name.includes(word.toLowerCase())),
	)
	if (destination) {
		const primary = list.filter(trip => destinationOfTitle(trip.title)?.key === destination.key)
		const mentioned = list.filter(trip =>
			!primary.includes(trip)
			&& [destination.name, ...(destination.aliases || [])].some(word => String(trip.title || '').includes(word)))
		return [...primary, ...mentioned].slice(0, limit)
	}
	const match = themeTripRules.find(rule => rule.categories.includes(name))?.match
	if (!match)
		return []
	return list.filter(trip => match(trip)).slice(0, limit)
}

export interface DestinationCard {
	key: string
	/** 没有登记照片时为空 */
	photo: string
	alt: string
	/** 对应的示例行程；没有则为 0 */
	tripId: number
	tripTitle: string
	days: number
	/** 行程的预算估算原文（如 Est. from CNY 14,000 for two）；没有示例行程时为空 */
	budget: string
}

/** 行程库（promotion/case-share 列表）→ 目的地卡片数据 */
export function buildDestinationCards(trips: any[]): DestinationCard[] {
	const list = Array.isArray(trips) ? trips : []
	return destinations.map((d) => {
		// 先按专属关键词找（如 Beijing First-Timer），找不到再按目的地名称找
		const title = (t: any) => String(t?.title || '')
		const trip = list.find(t => d.match.some(k => title(t).includes(k)))
			|| list.find(t => [d.name, ...(d.aliases || [])].some(word => title(t).includes(word)))
		const photo = destinationPhotos.find(p => p.key === d.key)
		return {
			key: d.key,
			photo: photo?.photo || '',
			alt: photo?.alt || '',
			tripId: Number(trip?.id) || 0,
			tripTitle: trip?.title || '',
			days: Number(trip?.days) || 0,
			budget: trip?.budget || '',
		}
	})
}

/**
 * 与某条内容同目的地的其它内容（用于行程页 ↔ 攻略页互链）。
 * items 里每项要有 title；excludeId 用来排除当前页自己
 */
export function relatedByDestination<T extends { id: number, title: string }>(title: string, items: T[], excludeId?: number, limit = 3): T[] {
	const destination = destinationOfTitle(title)
	if (!destination)
		return []
	return (Array.isArray(items) ? items : [])
		.filter(item => item.id !== excludeId && destinationOfTitle(item.title)?.key === destination.key)
		.slice(0, limit)
}
