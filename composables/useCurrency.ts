/**
 * 货币符号组合函数（从 runtimeConfig.public.currency 读取，环境变量 NUXT_PUBLIC_CURRENCY 配置）
 * 安全：无 Nuxt 上下文时不崩（返回默认值 $）
 */

let _cachedCurrency: string | null = null

export function useCurrency() {
	const currency = computed(() => {
		if (_cachedCurrency !== null)
			return _cachedCurrency
		try {
			const { public: pub } = useRuntimeConfig()
			_cachedCurrency = pub.currency || '$'
		}
		catch {
			_cachedCurrency = '$'
		}
		return _cachedCurrency
	})

	/** 模板字符串中的 ¥/$ 替换为当前货币符号 */
	const swap = (text: string): string => {
		if (!text)
			return text
		return text.replace(/[¥￥$]/g, currency.value)
	}

	/** 数字 → "符号+数字" */
	const fmt = (n: number | string): string => `${currency.value}${n}`

	/** 区间："¥3,000-6,000" → "$3,000-6,000" */
	const fmtRange = (range: string): string => swap(range)

	return { currency, swap, fmt, fmtRange }
}
