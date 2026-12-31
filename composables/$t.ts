import { USD_SYMBOL } from '~/utils/money'

export function $t(...args: any[]) {
	const { t } = useI18n()
	const cur = USD_SYMBOL
	if (args.length >= 2 && args[1] && typeof args[1] === 'object' && !Array.isArray(args[1])) {
		args[1] = { ...args[1], cur }
	}
	else {
		args[1] = { cur }
	}
	return t(...args)
}
