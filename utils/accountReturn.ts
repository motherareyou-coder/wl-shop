// Vue Router 已对 query 解码一次。保留站内查询和锚点，避免误解码嵌套参数。
export function accountReturn(value: unknown, fallback: string) {
	return typeof value === 'string' && /^\/(?![/\\])/.test(value) ? value : fallback
}
