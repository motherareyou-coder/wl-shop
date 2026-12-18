import type { Address, CartItem, Coupon, OrderSettlement, Price, SKU } from '~/types'

export interface Basket {
	validList: CartItem[]
	invalidList: CartItem[]
}

export interface Offer extends Partial<CartItem> {
	name?: string
	price?: number
	picUrl?: string
	spuName?: string
	spuId?: number
	skuId?: number
	categoryId?: number
	count: number
}

export type Totals = Partial<Price>
export interface Quote extends OrderSettlement {
	coupons?: Coupon[]
	promotions?: { description: string, discountPrice: number }[]
}

export function skuParams(lines: Offer[], omitCartId: boolean) {
	return lines.map(row => ({
		skuId: row.sku?.id || row.skuId,
		count: row.count,
		cartId: omitCartId ? undefined : row.id,
		productPrice: row.sku?.price ?? row.price,
		categoryId: row.spu?.categoryId ?? row.categoryId,
	}))
}

export function useCheckOut(key: string, lines: Ref<Offer[]>, coupon: Ref<number | undefined>, options: {
	address?: Ref<Address | undefined>
	points?: Ref<boolean>
	promotion?: Record<string, number>
} = {}) {
	const api = useNuxtApp().$api
	const user = useUserStore()
	const query = computed(() => {
		if (!lines.value.length)
			return null
		const params: Record<string, number | boolean | undefined> = {
			couponId: coupon.value,
			pointStatus: options.points?.value ?? false,
			deliveryType: 1,
			addressId: options.address?.value?.id,
			...options.promotion,
		}
		skuParams(lines.value, !!options.promotion || !user.id).forEach((line, index) => {
			for (const [name, value] of Object.entries(line))
				params[`items[${index}].${name}`] = value
		})
		return params
	})
	return useAsyncData(`shop-quote-${key}`, async () => {
		if (!query.value)
			return { quote: null, prices: {} as Record<number, number> }
		const quote = await api<Quote>('trade/order/settlement', { params: query.value })
		const prices: Record<number, number> = {}
		if (!options.promotion && lines.value.length) {
			const spuIds = lines.value.map(row => row.spu?.id ?? row.spuId)
			const offers = await api<{ skus: (SKU & { promotionPrice?: number })[] }[]>('trade/order/settlement-product', { params: { spuIds } }).catch(() => [])
			for (const offer of offers || []) {
				for (const sku of offer.skus || []) {
					if (sku.promotionPrice != null)
						prices[sku.id] = sku.promotionPrice
				}
			}
		}
		return { quote, prices }
	}, { watch: [query] })
}
