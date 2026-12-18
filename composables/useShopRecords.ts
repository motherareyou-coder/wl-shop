export interface ShopRecords<T> {
	list: T[]
	total: number
}

/** 账户列表统一通过 query 参数翻页，过滤条件变化时回到第一页。 */
export function useShopPage() {
	const router = useRouter()
	const route = useRoute()
	const page = computed(() => {
		const n = Number(route.query.page)
		return Number.isSafeInteger(n) && n > 0 ? n : 1
	})
	function show(next: number, changes: Record<string, string | undefined> = {}) {
		return router.replace({ query: { ...route.query, ...changes, page: next > 1 ? String(next) : undefined } })
	}
	return { page, show }
}

export function useShopRecords<T>(url: string | (() => string), params: () => Record<string, unknown>) {
	return useAPI<ShopRecords<T>>(url, { params: computed(params), transform: data => data || { list: [], total: 0 } })
}
