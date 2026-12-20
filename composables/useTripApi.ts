/**
 * 行程库（promotion/case-share）的共享请求。
 * 首页、行程页、定制页、全套页、攻略页和顶部导航菜单用的是同一份数据：
 * 固定 key + 复用缓存，同一次服务端渲染只请求一次，客户端后续导航也不再重复请求。
 * 列表用不到正文，正文在 transform 里清掉，页面载荷里不带全文。
 */
import { mapCase } from '~/composables/useCaseShareApi'

/** 服务端取过的数据在客户端后续导航里直接复用，不重复请求 */
function reuseCachedData(key: string, nuxtApp: any) {
	return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
}

// 主列表保留错误与重试状态。推荐区、导航等可选内容仍通过 useAllTrips 降级。
export function useTripDirectory() {
	return useAPI<any>('promotion/case-share/page', {
		params: { pageNo: 1, pageSize: 50 },
		key: 'trips-all',
		// 同一次渲染里多处同时要这份数据时共用一个请求，不各发各的
		dedupe: 'defer',
		transform: res => ((res?.list || []) as any[]).map((raw) => {
			const item = mapCase(raw)
			item.content = ''
			return item
		}),
		getCachedData: reuseCachedData,
	})
}

export async function useAllTrips() {
	const { data, error } = await useTripDirectory()
	return error.value ? [] : ((data.value || []) as any[])
}

/**
 * 精选行程（服务端渲染用）：置顶首页的在前，不足按最新补齐。
 * 直接取 useAllTrips 的同一份列表（接口本身就是「置顶在前、最新在后」），不再单独请求。
 */
export async function useFeaturedCases(limit: number) {
	return (await useAllTrips()).slice(0, limit)
}
