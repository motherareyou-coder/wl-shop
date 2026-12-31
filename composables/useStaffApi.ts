/**
 * 服务人员（陪侍师）相关接口 —— 对接 member/service-provider
 * 后端模块：服务人员管理（admin 有 CRUD/审核/上下架，app 有公开列表/详情）
 */

/** service-provider 原始返回 → 前端展示模型 */
export interface StaffVO {
	id: number
	userId: number
	name: string // ← nickname
	role: string
	avatar: string
	lifePhotos: string[]
	bio: string // ← intro
	skills: string[]
	serviceTypes: string[]
	languages: string[]
	specialties: string[]
	cities: string[]
	baseLocation: string
	rating: number
	orders: number // ← serviceCount
	years: number
	viewCount: number
}

function parseJsonArray(v: unknown): string[] {
	if (Array.isArray(v))
		return v as string[]
	if (typeof v === 'string' && v) {
		try {
			const arr = JSON.parse(v)
			return Array.isArray(arr) ? arr : []
		}
		catch {
			return []
		}
	}
	return []
}

function mapStaff(raw: any): StaffVO {
	return {
		id: raw.id,
		userId: raw.userId,
		name: raw.nickname || '',
		role: raw.role || '',
		avatar: raw.avatar || '',
		lifePhotos: parseJsonArray(raw.lifePhotos).filter(url => typeof url === 'string' && url.trim()),
		bio: raw.intro || '',
		skills: parseJsonArray(raw.skills),
		serviceTypes: parseJsonArray(raw.serviceTypes),
		languages: parseJsonArray(raw.languages),
		specialties: parseJsonArray(raw.specialties),
		cities: parseJsonArray(raw.cities),
		baseLocation: raw.baseLocation || '',
		// 评分只认后台数据：没有就记 0（展示层据此隐藏），不再兜底成 5 星
		rating: Number(raw.serviceCount) > 0 && Number(raw.rating) > 0 ? Number(raw.rating) : 0,
		orders: Number(raw.serviceCount) || 0,
		years: Number(raw.years) || 0,
		viewCount: Number(raw.viewCount) || 0,
	}
}

export function useStaffApi() {
	/** 公开列表（审核通过 + 上架），筛选：serviceType/language/city/keyword */
	const publicPage = (params: {
		pageNo?: number
		pageSize?: number
		serviceType?: string
		language?: string
		city?: string
		keyword?: string
	}) => $api<any>('member/service-provider/public-page', { method: 'get', params })

	/** 公开详情 */
	const publicGet = (id: number) => $api<any>('member/service-provider/public-get', { method: 'get', params: { id } })

	/** 浏览量 +1 */
	const addViewCount = (id: number) => $api('member/service-provider/add-view-count', { method: 'put', params: { id } })

	return { publicPage, publicGet, addViewCount, mapStaff }
}

/**
 * 服务人员列表（服务端渲染用）：数据在服务端就取好、直接进入 SSR HTML；
 * 接口异常时返回空数组（页面显示空态），不会让整页报错。
 * key 用于区分不同页面的请求缓存，同一页面内不要重复。
 */
export async function useStaffList(params: Parameters<ReturnType<typeof useStaffApi>['publicPage']>[0], key: string) {
	const { data, error } = await useAPI<any>('member/service-provider/public-page', { params, key })
	const { mapStaff } = useStaffApi()
	return error.value ? [] : ((data.value?.list || []) as any[]).map(mapStaff)
}

// 公开团队页和服务页使用相同的人员数据，保留加载失败与重试状态。
export async function useTravelTeam() {
	const nuxt = useNuxtApp()
	const { data, pending, error, refresh } = await useAsyncData('travel-team', async () => {
		const all = new Map<number, StaffVO>()
		const pageSize = 50
		for (let pageNo = 1; ; pageNo++) {
			const page = await nuxt.$api<{ list: unknown[], total: number }>('member/service-provider/public-page', {
				params: { pageNo, pageSize },
			})
			if (!Array.isArray(page?.list) || !Number.isSafeInteger(page.total) || page.list.length !== Math.min(pageSize, page.total - all.size))
				throw new Error('Incomplete host directory')
			for (const item of page.list.map(mapStaff)) {
				if (!item.id || all.has(item.id))
					throw new Error('Invalid host directory')
				all.set(item.id, item)
			}
			if (all.size === page.total)
				break
		}
		return [...all.values()]
	}, { dedupe: 'defer' })
	const team = computed(() => data.value || [])
	return { team, pending, error, refresh }
}
