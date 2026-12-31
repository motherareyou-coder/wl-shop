/** 只保留独立的攻略分页。筛选条件、推广参数和表单预填不进入规范网址。 */
export function guidePageQuery(path: string, page: unknown) {
	return path === '/en/articles' && typeof page === 'string' && /^[1-9]\d*$/.test(page) && Number.isSafeInteger(Number(page)) && Number(page) > 1
		? `?page=${page}`
		: ''
}
