import type { ProductDetail } from '~/types'

export function useProperties(info: Ref<ProductDetail | null | undefined>) {
	const options = computed(() => {
		const product = info.value
		if (!product)
			return []
		if (typeof product.propertyList === 'string') {
			try {
				const list = JSON.parse(product.propertyList)
				if (Array.isArray(list) && list.length)
					return list as ProductDetail['propertyList']
			}
			catch {
				// 按实际 SKU 还原选项
			}
		}
		else if (product.propertyList?.length) {
			return product.propertyList
		}
		const groups = new Map<number, ProductDetail['propertyList'][number]>()
		for (const sku of product.skus || []) {
			for (const p of sku.properties || []) {
				const group = groups.get(p.propertyId) || { id: p.propertyId, name: p.propertyName, values: [] as { id: number, name: string }[] }
				if (!group.values.some(item => item.id === p.valueId))
					group.values.push({ id: p.valueId, name: p.valueName })
				groups.set(p.propertyId, group)
			}
		}
		return [...groups.values()]
	})
	return options
}
