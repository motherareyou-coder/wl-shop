/**
 * 旧静态页面的地址对照（只是跳转用的编号，不含内容）：
 * /packages/<slug> 原来是写死在前端的 6 条路线，现在迁成后台的示例行程；
 * /articles/planning/<slug> 原来是 3 篇静态指南，现在迁成后台的攻略草稿。
 * 旧地址在 nuxt.config.ts 的 routeRules 里 301 到新地址；带 ?journey=<旧短地址> 进来的链接靠这张表找到对应行程
 */
export const LEGACY_TRIP_BY_SLUG: Record<string, number> = {
	'silk-road': 23,
	'yunnan': 24,
	'tibet': 25,
	'jiangnan': 26,
	'beijing': 27,
	'chengdu': 28,
}

export const LEGACY_GUIDE_BY_SLUG: Record<string, number> = {
	'first-trip-to-china': 70,
	'compare-private-china-tour-quotes': 71,
	'when-to-book-a-local-host': 72,
}
