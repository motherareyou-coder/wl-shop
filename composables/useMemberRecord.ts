// 详情接口会对不存在或无权限的记录返回 null。Nuxt 把顶层 null 视作缓存缺失，
// 在客户端重复发起请求。用对象包裹空结果，使服务端和客户端首屏保持一致。
export function useMemberRecord<T>(endpoint: string, id: number, immediate = true) {
	const { $api } = useNuxtApp()
	return useAsyncData(`member:${endpoint}:${id}`, async () => ({
		record: Number.isSafeInteger(id) && id > 0 ? await $api<T | null>(endpoint, { params: { id } }) : null,
	}), { immediate })
}
