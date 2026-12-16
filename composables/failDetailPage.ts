/**
 * 从路由参数解析正整数 id。
 * 非数字地址（如 /product/utils）会落进 [id] 动态路由，这里返回 null，由页面直接返回 404。
 */
export function parseRouteId(param: unknown): number | null {
	const raw = Array.isArray(param) ? param[0] : param
	if (raw === undefined || raw === null || raw === '')
		return null
	const n = Number(raw)
	return Number.isInteger(n) && n > 0 ? n : null
}

/**
 * 详情页取数失败时的统一处理（案例 / 陪侍师 / 商品 / 文章详情共用）。
 *
 * 后端正常应答但记录不存在、已下线时，返回的是 HTTP 200 + 业务错误码（code≠0）；
 * `plugins/api.ts` 把响应体 `{ code, data, msg }` 作为 cause 抛出，它是一个普通对象（不是 Error）。
 * - 业务错误（code≠0 且 code≠500）→ 真实 404，不留一个空页面被收录
 * - 其余情况（后端 HTTP 5xx、code 500「系统异常」、网络不通、超时）→ 5xx，让搜索引擎稍后重试
 *
 * 返回类型是 never：调用之后代码不会再往下走，调用方不需要再写 return / throw。
 */
export function failDetailPage(error: unknown, notFoundMessage: string, serverMessage: string): never {
	// 没有错误对象：接口正常返回但数据为空（记录不存在），或路由 id 不合法 → 404
	if (!error)
		throw createError({ statusCode: 404, statusMessage: notFoundMessage, fatal: true })
	const cause = (error as { cause?: unknown }).cause
	const businessCode = cause && typeof cause === 'object' && !(cause instanceof Error)
		? (cause as { code?: unknown }).code
		: undefined
	const isNotFound = typeof businessCode === 'number' && businessCode !== 0 && businessCode !== 500
	if (isNotFound)
		throw createError({ statusCode: 404, statusMessage: notFoundMessage, fatal: true })
	throw createError({ statusCode: 500, statusMessage: serverMessage, fatal: true })
}
