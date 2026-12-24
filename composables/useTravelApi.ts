import type { PaymentCreateResp, PreOrderConfirmReq } from '~/types/travel'

/** 订单变更由用户操作触发。列表与详情在各自的页面通过 useAPI 或 useMemberRecord 读取，供 SSR 和刷新共用。 */
export function usePreOrderApi() {
	const confirm = (data: PreOrderConfirmReq) => $api('travel/pre-order/confirm', { method: 'put', body: data })
	const cancel = (id: number) => $api('travel/pre-order/cancel', { method: 'put', params: { id } })
	return { confirm, cancel }
}

export function useTravelOrderApi() {
	const confirmRemaining = (orderLineId: number, proof?: string) => $api('travel/order/confirm-remaining', { method: 'put', params: { orderLineId, proof } })
	const cancel = (id: number) => $api('travel/order/cancel', { method: 'put', params: { id } })
	return { confirmRemaining, cancel }
}

export function useTravelPaymentApi() {
	const create = (preOrderLineId: number) => $api<PaymentCreateResp>('travel/payment/create', { method: 'post', body: { preOrderLineId } })
	const paymentStatus = (preOrderLineId: number) => $api<PaymentCreateResp | null>('travel/payment/status', { params: { preOrderLineId } })
	return { create, paymentStatus }
}
