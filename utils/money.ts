// 新报价、商城价和支付都以美元计价。接口传整数美分，展示时拆分小数位，不做汇率换算。
export const STORE_CURRENCY = 'USD'
export const USD_SYMBOL = '$'

export type MoneyCurrency = 'USD' | 'CNY'
export type Cents = number | string | null | undefined

export function moneyParts(cents: Cents, currency: string | null | undefined) {
	if (typeof cents === 'string' && !/^-?\d+$/.test(cents))
		return null
	if (cents == null || !Number.isSafeInteger(Number(cents)))
		return null
	const value = Number(cents)
	const digits = String(Math.abs(value)).padStart(3, '0')
	const unit = currency === STORE_CURRENCY ? USD_SYMBOL : currency === 'CNY' ? 'CNY\u00A0' : ''
	return {
		sign: value < 0 ? '-' : '',
		unit,
		amount: `${digits.slice(0, -2)}.${digits.slice(-2)}`,
	}
}

// 仅旧版旅行接口未带币种时按当时合同的人民币分展示。未知商城订单不能套用此规则。
export function bookingAmount(cents: Cents, currency: string | null | undefined) {
	const parts = moneyParts(cents, currency ?? 'CNY')
	return parts?.unit ? parts.sign + parts.unit + parts.amount : '--'
}

// 币种来自单据，不从界面、支付渠道或站点配置猜测。不同币种的单据不能合并支付。
export function isUsdBooking(booking?: { currency?: string | null, lines?: { currency?: string | null }[] } | null) {
	return booking?.currency === STORE_CURRENCY
		&& (!booking.lines || booking.lines.every(line => line.currency == null || line.currency === STORE_CURRENCY))
}
