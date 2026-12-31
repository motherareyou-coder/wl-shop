/** 只发送来源页面和业务编号，不把整条 URL 或客户信息写进来源。 */
export function useTripSource() {
	const route = useRoute()
	const visit = useState<import('~/utils/firstVisit').FirstVisit | undefined>('first-visit')
	function id(value: unknown) {
		const n = typeof value === 'string' ? Number(value) : 0
		return Number.isSafeInteger(n) && n > 0 ? n : undefined
	}
	return computed(() => ({
		sourcePage: route.path,
		...visit.value,
		routeId: id(route.query.journey),
		destinationId: id(route.query.destinationId),
		caseId: id(route.query.caseId),
		preferredProviderId: id(route.query.preferredProviderId || route.query.host),
		preOrderId: id(route.query.preOrderId),
	}))
}

export function useTripConsultation() {
	const source = useTripSource()
	let previous = ''
	let requestKey = ''
	return async (input: { name: string, email: string, destination?: string, destinationId?: number, travelerCount?: number, message?: string, tripType?: string }) => {
		const body = { ...source.value, ...input }
		const snapshot = JSON.stringify(body)
		if (!requestKey || previous !== snapshot) {
			requestKey = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('')
			previous = snapshot
		}
		await $api<boolean>('travel/consultation/create', { method: 'post', body: { ...body, requestKey } })
		previous = requestKey = ''
	}
}

/** 只在业务接口确认接收后记一次。跨页面保留首次来源，统计故障不影响业务回执。 */
export function useTripLead() {
	const { gtag } = useGtag()
	const entry = useTripSource()
	return (source: string) => {
		const { firstChannel, firstLandingPage, firstReferrer, sourcePage } = entry.value
		try {
			gtag('event', 'generate_lead', {
				source,
				first_channel: firstChannel || 'unknown',
				first_landing: firstLandingPage,
				first_referrer: firstReferrer,
				submit_page: sourcePage,
			})
		}
		catch {
			// 禁用统计时也应正常显示提交成功。
		}
	}
}
