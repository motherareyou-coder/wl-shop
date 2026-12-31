// 只规范公开旅行页。未知路径、私有路由、业务 slug 和查询参数不做全局小写转换。
export default defineNuxtRouteMiddleware((to) => {
	const match = /^\/en(?:\/(articles|trips|case|staff|stories|destinations|custom|full|companion|help|how-it-works|terms|privacy)(?:\/([^/]+))?)?\/?$/i.exec(to.path)
	if (!match)
		return
	const section = match[1]?.toLowerCase()
	let path = section ? `/en/${section}` : '/en'
	if (match[2]) {
		if (section === 'destinations') {
			if (!/^[a-z0-9-]+$/.test(match[2]))
				return
			path += `/${match[2]}`
		}
		else {
			if (!['articles', 'trips', 'case', 'staff', 'stories'].includes(section))
				return
			let raw: string
			try {
				raw = decodeURIComponent(match[2])
			}
			catch {
				return
			}
			const id = parseRouteId(raw)
			if (!id)
				return
			path += `/${id}`
		}
	}
	const query = { ...to.query }
	const first = path === '/en/articles' && query.page === '1'
	if (first)
		delete query.page
	if (path !== to.path || first)
		return navigateTo({ path, query, hash: to.hash }, { redirectCode: 301, replace: true })
})
