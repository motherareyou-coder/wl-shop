// 仅允许公开旅行地址与枚举来源。绝不保存整条 URL、客户输入、订单号或其他来源域名。
export const landingPath = /^\/en(?:\/(?:articles|case|trips|staff|stories)(?:\/[1-9]\d*)?|\/destinations(?:\/[a-z0-9-]+)?|\/(?:custom|full|companion|help|how-it-works))?$/
const providers = {
	'chatgpt.com': 'ai',
	'chat.openai.com': 'ai',
	'perplexity.ai': 'ai',
	'claude.ai': 'ai',
	'gemini.google.com': 'ai',
	'copilot.microsoft.com': 'ai',
	'google.com': 'organic',
	'bing.com': 'organic',
	'duckduckgo.com': 'organic',
	'search.yahoo.com': 'organic',
} as const

export interface FirstVisit {
	firstLandingPage: string
	firstChannel: 'organic' | 'ai' | 'other' | 'unknown'
	firstReferrer?: string
}

export function classifyVisit(url: URL, referrer: string): FirstVisit | undefined {
	const path = url.pathname.replace(/\/$/, '')
	if (!landingPath.test(path) || path.length > 120)
		return
	const firstLandingPage = path
	const query = url.searchParams
	let host = ''
	try {
		if (referrer)
			host = new URL(referrer).hostname.replace(/^www\./, '')
	}
	catch {
		// 无法识别的来源按未知处理。
	}
	if (query.has('gclid') || query.has('msclkid') || /^(?:cpc|ppc|paid.*|display|email)$/i.test(query.get('utm_medium') || ''))
		return { firstLandingPage, firstChannel: 'other' }
	if (!host && query.get('utm_source') === 'chatgpt.com')
		host = 'chatgpt.com'
	if (/^google\.(?:[a-z]{2}|(?:co|com)\.[a-z]{2})$/.test(host))
		host = 'google.com'
	if (Object.hasOwn(providers, host))
		return { firstLandingPage, firstChannel: providers[host as keyof typeof providers], firstReferrer: host }
	const internal = host === url.hostname.replace(/^www\./, '')
	return { firstLandingPage, firstChannel: host && !internal ? 'other' : 'unknown' }
}

export function validVisit(input: FirstVisit | undefined) {
	if (!input || !landingPath.test(input.firstLandingPage) || input.firstLandingPage.length > 120)
		return false
	if (input.firstReferrer != null)
		return Object.hasOwn(providers, input.firstReferrer) && providers[input.firstReferrer as keyof typeof providers] === input.firstChannel
	return ['unknown', 'other'].includes(input.firstChannel)
}
