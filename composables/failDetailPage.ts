/**
 * 从路由参数解析正整数 id。
 * 非数字地址（如 /product/utils）会落进 [id] 动态路由，这里返回 null，由页面直接返回 404。
 */
export function parseRouteId(param: unknown): number | null {
	const raw = Array.isArray(param) ? param[0] : param
	if (typeof raw !== 'number' && (typeof raw !== 'string' || !/^\d+$/.test(raw)))
		return null
	const n = Number(raw)
	return Number.isSafeInteger(n) && n > 0 ? n : null
}

/**
 * 详情页取数失败时的统一处理（案例 / 陪侍师 / 商品 / 文章详情共用）。
 *
 * 后端正常应答但记录不存在、已下线时，返回的是 HTTP 200 + 业务错误码（code≠0）；
 * `plugins/api.ts` 把响应体 `{ code, data, msg }` 作为 cause 抛出，它是一个普通对象（不是 Error）。
 * HTTP 错误和同号业务码保留原状态。其他业务码沿用未发布记录的处理方式。
 * 网络故障不视作下架。只传静态描述，页面不展示接口原文。
 *
 * 返回类型是 never：调用之后代码不会再往下走，调用方不需要再写 return / throw。
 */
export function failDetailPage(error: unknown, notFoundMessage: string, serverMessage: string): never {
	// 没有错误对象：接口正常返回但数据为空（记录不存在），或路由 id 不合法 → 404
	if (!error)
		throw createError({ statusCode: 404, statusMessage: notFoundMessage, fatal: true })
	const { cause, statusCode } = error as { cause?: unknown, statusCode?: number }
	const businessCode = cause && typeof cause === 'object' && !(cause instanceof Error)
		? (cause as { code?: unknown }).code
		: undefined
	const httpStatus = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 400 && value <= 599
	let status = httpStatus(statusCode) ? statusCode : 500
	if (typeof businessCode === 'number' && businessCode !== 0)
		status = httpStatus(businessCode) ? businessCode : 404
	throw createError({ statusCode: status, statusMessage: status === 404 ? notFoundMessage : serverMessage, fatal: true })
}
