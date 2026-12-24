/**
 * 内容按分类归类的规则。目的地清单、照片地址这些内容都在后台（分类树 + 行程的 categoryIds），
 * 这里只有规则，没有任何内容数据：
 * - 导航某个分类下的行程缩略图：后台把行程勾选到了哪个分类，就出现在哪个分类下
 * - 行程页、攻略页的「相关内容」：和当前内容有共同分类的内容
 * - 定制页的目的地卡：分类树里的目的地分类（名称、一句话介绍、封面图）+ 该分类下排在最前的行程
 */
import type { GuideCategory } from '~/composables/useGuideApi'

export interface DestinationCard {
	/** 分类编号 */
	id: number
	name: string
	/** 一句话介绍（后台分类的描述），没有配置时为空串 */
	description: string
	/** 封面图（后台分类的封面图），没有配置时为空串 */
	photo: string
	/** 该分类下排在最前的行程；没有时为 0 */
	tripId: number
	tripTitle: string
	days: number
	/** 行程的预算估算原文；没有示例行程时为空串 */
	budget: string
}

const categoryIdsOf = (item: any): number[] => (Array.isArray(item?.categoryIds) ? item.categoryIds : [])

/** 归属某分类的行程，保持行程库原来的顺序（置顶在前、最新在后） */
export function tripsForCategory(categoryId: number, trips: any[], limit = 5): any[] {
	if (!categoryId || limit <= 0)
		return []
	return (Array.isArray(trips) ? trips : []).filter(trip => categoryIdsOf(trip).includes(Number(categoryId))).slice(0, limit)
}

/**
 * 分类树里的目的地分类：按目的地接口标识匹配，不依赖分类排序。
 * 分类树为空或还没有分类时返回空数组
 */
export function destinationCategories(tree: GuideCategory[]): GuideCategory[] {
	return (tree || []).flatMap(node => node.destinationSlug ? [node] : destinationCategories(node.children))
}

/**
 * 目的地卡：每个目的地分类一张，配上该分类下排在最前的行程
 */
export function buildDestinationCards(categories: GuideCategory[], trips: any[]): DestinationCard[] {
	return (categories || []).map((category) => {
		const trip = tripsForCategory(category.id, trips, 1)[0]
		return {
			id: category.id,
			name: category.name,
			description: category.description || '',
			photo: category.picUrl || '',
			tripId: Number(trip?.id) || 0,
			tripTitle: trip?.title || '',
			days: Number(trip?.days) || 0,
			budget: trip?.budget || '',
		}
	})
}

/**
 * 与某条内容同分类的内容（行程页 ↔ 攻略页互链、相关行程）。
 * 同分类的条数越多越靠前；items 里每项要有 categoryIds（攻略用 categoryId 当成只有一个分类）
 */
export function relatedByCategory<T extends { id: number, categoryIds?: number[], categoryId?: number }>(
	categoryIds: number[],
	items: T[],
	excludeId?: number,
	limit = 3,
): T[] {
	const wanted = new Set((categoryIds || []).map(Number))
	if (!wanted.size)
		return []
	const idsOf = (item: T) => item.categoryIds?.length ? item.categoryIds : [item.categoryId]
	return (Array.isArray(items) ? items : [])
		.filter(item => item.id !== excludeId && idsOf(item).some(id => wanted.has(Number(id))))
		.sort((a, b) => idsOf(b).filter(id => wanted.has(Number(id))).length - idsOf(a).filter(id => wanted.has(Number(id))).length)
		.slice(0, limit)
}

/**
 * 一段文字（人员的常驻城市、询单里填的目的地）对应的目的地封面图。
 * 只按分类名称匹配：文字里出现了哪个目的地分类的名称，就用它的封面图；都不匹配返回空串
 */
export function categoryPhotoForText(categories: GuideCategory[], text: string): string {
	const value = String(text || '').toLowerCase()
	if (!value)
		return ''
	const hit = (categories || []).find(category => category.name && value.includes(category.name.toLowerCase()))
	return hit?.picUrl || ''
}
