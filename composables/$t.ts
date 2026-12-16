/**
 * 货币符号缓存（避免每次 $t() 调 useRuntimeConfig——在事件回调等无 Nuxt 上下文场景会抛错）
 * 首次成功调用时缓存，之后直接读
 */
let _cur: string | null = null

function getCurrency(): string {
	if (_cur !== null)
		return _cur
	try {
		const { public: pub } = useRuntimeConfig()
		_cur = pub.currency || '$'
	}
	catch {
		_cur = '$' // 无上下文时兜底
	}
	return _cur
}

export function $t(...args: any[]) {
	const { t } = useI18n()
	// 货币占位符注入：locale 文案里写 {cur}800，由这里统一注入环境变量值
	const cur = getCurrency()
	if (args.length >= 2 && args[1] && typeof args[1] === 'object' && !Array.isArray(args[1])) {
		args[1] = { cur, ...args[1] }
	}
	else {
		args[1] = { cur }
	}
	return t(...args)
}
