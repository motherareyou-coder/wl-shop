import type { BookingLine, BookingTab } from '~/types/travel'

const stages: Record<string, string> = { 0: 'new', 1: 'contacting', 2: 'preOrderCreated', 3: 'closed', NEW: 'new', CONTACTING: 'contacting', PRE_ORDER_CREATED: 'preOrderCreated', CLOSED: 'closed' }

export function canPayLine(status: number, line: BookingLine) {
	return ([1, 2].includes(Number(status)) && Number(line.lineStatus ?? 0) <= 3) && [2, 3].includes(Number(line.lineType)) && [2, 3].includes(Number(line.paymentType))
}

export function useBookingLabels() {
	const dayjs = useDayjs()
	const { t, te } = useI18n()
	function date(value?: string) {
		return value && dayjs(value).isValid() ? dayjs(value).format('D MMM YYYY') : ''
	}
	function period(start?: string, end?: string) {
		return [...new Set([date(start), date(end)])].filter(Boolean).join(' – ') || t('iw.member.noDates')
	}
	function field(key: 'po' | 'ord' | 'lt' | 'pt' | 'ts' | 'audit' | 'line', value?: number | string | null) {
		const code = `travel.status.${key}_${value}`
		return te(code) ? t(code) : t('travel.status.unknown')
	}
	function status(tab: BookingTab, value?: number | string) {
		if (tab === 'preorder' || tab === 'order')
			return field(tab === 'preorder' ? 'po' : 'ord', value)
		const key = stages[String(value)]
		return key ? t(`travel.status.${key}`) : String(value ?? t('travel.status.pending'))
	}
	function category(value?: number) {
		const key = ['', 'tripType', 'hostType', 'bothType'][Number(value)]
		return key ? t(`iw.member.${key}`) : ''
	}
	return { date, period, field, status, category }
}
