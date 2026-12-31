/** SSR 保留同一套可重试/清除筛选的界面，仅改变 HTTP 状态。站内导航由页面的响应式 noIndex 接管。 */
export function useDirectoryStatus(failed: unknown, invalid = false) {
	if (!import.meta.server || (!failed && !invalid))
		return
	const event = useRequestEvent()
	if (!event)
		return
	setResponseStatus(event, failed ? 503 : 404)
	useResponseHeader('Cache-Control').value = 'no-store'
	if (failed)
		useResponseHeader('Retry-After').value = '60'
}
