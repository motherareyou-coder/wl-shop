import type { Booking, BookingLine } from '~/types/travel'
import type { SupportAction, SupportRequest, SupportTicket, TravelSupportConfig } from '~/types/travel-support'

export function useTravelSupportConfig(preOrderId?: number) {
	return useAPI<TravelSupportConfig>('travel/after-sale/config', {
		params: preOrderId ? { preOrderId } : {},
	})
}

export function supportsTravelRequest(booking: Booking, formal: boolean) {
	const active = formal ? booking.status !== 3 : !booking.orderId && [1, 2].includes(booking.status)
	return active && !!booking.lines?.some(line => line.lineStatus !== 9)
}

export function canRateTravelLine(line: BookingLine) {
	return line.lineStatus !== 9 && (line.lineType === 1 || !!line.assignments?.length)
}

export function supportProgressKey(ticket: SupportTicket) {
	if (ticket.kind === 'REVIEW')
		return 'travelSupport.reviewSent'
	if (ticket.status === 'PROPOSED' && !ticket.actions.includes('ACCEPT'))
		return 'travelSupport.expired'
	return `travelSupport.next.${ticket.status}`
}

export function useTravelSupport() {
	// Identical retries reuse the key, even if the first response was lost.
	let previous = ''
	let requestKey = ''
	function create(body: SupportRequest) {
		const snapshot = JSON.stringify(body)
		if (previous !== snapshot) {
			requestKey = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('')
			previous = snapshot
		}
		return $api<number>('travel/after-sale/create', { method: 'post', body: { ...body, requestKey } })
	}
	function act(body: { id: number, version: number, action: SupportAction, content?: string, evidence?: string }) {
		return $api<boolean>('travel/after-sale/action', { method: 'post', body })
	}
	return { create, act }
}

export function supportContact(value?: string) {
	const text = value?.trim()
	if (!text || /[\r\n]/.test(text))
		return
	if (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(text))
		return { href: `mailto:${text}`, label: text, email: true }
	if (/^\+?[\d ().-]{5,25}$/.test(text) && text.replace(/\D/g, '').length >= 5)
		return { href: `tel:${text.replace(/[^\d+]/g, '')}`, label: text }
	if (/^https:\/\//i.test(text)) {
		try {
			const url = new URL(text)
			if (url.hostname && !url.username && !url.password)
				return { href: url.href, label: url.hostname }
		}
		catch {
			return undefined
		}
	}
}

export function invalidSupportEvidence(value: string) {
	const text = value.trim()
	return /^[a-z]+:|\/\/|www\./i.test(text) && !supportContact(text)?.href.startsWith('https://')
}
