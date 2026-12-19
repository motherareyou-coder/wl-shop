// 公开的行程构想。保留旧数字编号，链接统一用英文短地址。价格和可订性以询单结果为准。
export const tourPackages = [
	{ id: 1, slug: 'silk-road', key: 'silkroad', days: 12, sections: 6 },
	{ id: 2, slug: 'yunnan', key: 'yunnan', days: 8, sections: 5 },
	{ id: 3, slug: 'tibet', key: 'tibet', days: 10, sections: 6 },
	{ id: 4, slug: 'jiangnan', key: 'hangzhou', days: 6, sections: 5 },
	{ id: 5, slug: 'beijing', key: 'beijing', days: 5, sections: 5 },
	{ id: 6, slug: 'chengdu', key: 'chengdu', days: 4, sections: 4 },
] as const

export const journeyExtras = ['car', 'translation', 'photography', 'meal'] as const

export function getPackage(value: unknown) {
	return tourPackages.find(item => item.slug === value || String(item.id) === value)
}
