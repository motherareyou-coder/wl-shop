import { mapCase } from './useCaseShareApi'
import { catalogApi } from './useTravelCatalog'

// 专用目录不含正文，不受旧案例第一页长度、授权故事或商城内容影响。
export function useTripDirectory() {
	return useAPI<any>(`${catalogApi}/trip-list`, {
		key: 'trips-all',
		dedupe: 'defer',
		getCachedData: (key, app) => app.payload.data[key] ?? app.static.data[key],
		transform: (res) => {
			if (!Array.isArray(res))
				throw new Error('Invalid trip directory')
			return res.map(mapCase)
		},
	})
}

export async function useAllTrips() {
	const { data, error } = await useTripDirectory()
	return error.value ? [] : ((data.value || []) as ReturnType<typeof mapCase>[])
}

export async function useFeaturedCases(limit: number) {
	return (await useDiscovery({ limit })).trips
}
