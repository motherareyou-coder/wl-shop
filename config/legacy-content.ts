/**
 * 旧静态页面的地址对照（只是跳转用的编号，不含内容）：
 * /articles/planning/<slug> 原来是 3 篇静态指南，现在迁成后台的攻略草稿（#70–#72）。
 * 旧地址在 nuxt.config.ts 的 routeRules 里 301 到新地址。
 * /packages/<slug> 那 6 条静态路线迁成的隐藏行程（#23–#28）已按负责人意见删除，旧地址统一 301 到行程库。
 */
export const LEGACY_GUIDE_BY_SLUG: Record<string, number> = {
	'first-trip-to-china': 70,
	'compare-private-china-tour-quotes': 71,
	'when-to-book-a-local-host': 72,
}
