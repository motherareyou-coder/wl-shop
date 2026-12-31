import { USD_SYMBOL } from '~/utils/money'

/** 只用于已确定是美元的整元展示文案。结算金额统一由 moneyParts 格式化。 */
export function useCurrency() {
	const currency = computed(() => USD_SYMBOL)
	const fmt = (n: number | string) => `${currency.value}${n}`
	return { currency, fmt }
}
