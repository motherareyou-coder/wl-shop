export interface TravelSupportConfig {
	contact?: string
	urgent?: string
	description?: string
	reasons?: string[]
	rules?: string[]
}

export type SupportKind = 'CHANGE' | 'REFUND' | 'COMPLAINT' | 'URGENT' | 'REVIEW'
export type SupportAction = 'MESSAGE' | 'ACCEPT' | 'APPEAL' | 'CLOSE' | 'WITHDRAW'
export type SupportStatus = 'NEW' | 'OPEN' | 'WAITING' | 'PROPOSED' | 'EXECUTING' | 'RESOLVED' | 'CLOSED' | 'APPEAL' | 'WITHDRAWN'

export interface SupportTarget {
	lineId: number
	assignmentId?: number
	rating?: number
}

export interface SupportRequest {
	orderId?: number
	preOrderId?: number
	kind: SupportKind
	reason: string
	content: string
	items: SupportTarget[]
	evidence?: string
}

export interface SupportItem extends SupportTarget {
	currency?: string | null
	id: number
	destination?: string
	lineType: number
	serviceDate?: string
	timeSlot?: number
	providerId?: number
	providerName?: string
	status: 'OPEN' | 'READY' | 'EXECUTING' | 'DONE'
	solution?: string
	onlineAmount: number
	offlineAmount: number
	compensation: number
	coupon?: string
	refundStatus?: string
	newProviderId?: number
	newProviderName?: string
	newDate?: string
	newSlot?: number
	priceDelta?: number
	advance?: boolean
	cancelService?: boolean
}

export interface SupportMessage {
	id: number
	role: 'MEMBER' | 'STAFF' | 'SYSTEM'
	eventType?: string
	content: string
	evidence?: string
	createdAt: string
}

export interface SupportTicket {
	currency?: string | null
	id: number
	kind: SupportKind
	reason: string
	content: string
	orderId?: number
	preOrderId?: number
	bookingNo: string
	status: SupportStatus
	version: number
	createdAt: string
	updatedAt: string
	actions: SupportAction[]
	items: SupportItem[]
	messages: SupportMessage[]
	rule?: string
	expiresAt?: string
}
