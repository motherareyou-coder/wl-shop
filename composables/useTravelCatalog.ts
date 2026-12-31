import type { CaseShareVO } from './useCaseShareApi'
import type { GuideSummary } from './useGuideApi'
import { mapCase } from './useCaseShareApi'
import { mapGuideSummary } from './useGuideApi'

export const catalogApi = 'promotion/travel-catalog'

export interface WinkDestination {
	id: number
	slug: string
	name: string
	picUrl: string
	description: string
}
export interface WinkStory extends CaseShareVO {
	hostIds: number[]
	tripIds: number[]
}
interface Selection {
	destinations: WinkDestination[]
	trips: CaseShareVO[]
	stories: WinkStory[]
	guides: GuideSummary[]
	providerIds: number[]
	momentIds: number[]
}

// 自填多城市或非目录地点时，不能沿用来源页的单城市编号。
export function findDestinationId(places: { id: number, name: string }[], input: string) {
	const value = input.trim().toLowerCase()
	return value ? places.find(place => place.name.trim().toLowerCase() === value)?.id : undefined
}

export function destinationPath(item: WinkDestination) {
	return `/destinations/${encodeURIComponent(item.slug)}`
}

export function useDestinationDirectory() {
	return useAPI<WinkDestination[]>(`${catalogApi}/destinations`, {
		key: 'wink-destinations',
		dedupe: 'defer',
		transform: (rows) => {
			if (!Array.isArray(rows))
				throw new Error('Invalid destination directory')
			return rows.filter(item => item.slug && item.id)
		},
	})
}

export async function useDestinations() {
	const { data, error } = await useDestinationDirectory()
	return error.value ? [] : data.value || []
}

export async function useDiscovery(params: { destinationId?: number, tripId?: number, providerId?: number, limit?: number } = {}): Promise<Selection> {
	const { data, error } = await useAPI<any>(`${catalogApi}/discover`, {
		params,
		key: `wink-discovery-${JSON.stringify(params)}`,
		dedupe: 'defer',
	})
	const value = error.value ? {} : data.value || {}
	return {
		destinations: value.destinations || [],
		trips: (value.trips || []).map(mapCase),
		stories: (value.stories || []).filter((s: any) => s.verified === true).map((s: any) => ({
			...mapCase(s),
			hostIds: s.hostIds || [],
			tripIds: s.tripIds || [],
		})),
		guides: (value.guides || []).map(mapGuideSummary),
		providerIds: value.providerIds || [],
		momentIds: value.momentIds || [],
	}
}

// 推荐只提供 ID。展示前重新校验公开状态，并按后台顺序排列。
export async function useFeaturedHosts(ids: number[], required = false) {
	const { mapStaff } = useStaffApi()
	if (!ids.length)
		return []
	const { data, error } = await useAPI<any>('member/service-provider/public-page', {
		key: `wink-providers-${ids.join('-')}`,
		params: { ids: ids.join(','), pageNo: 1, pageSize: ids.length },
	})
	if (required && (error.value || !Array.isArray(data.value?.list)))
		throw createError({ statusCode: 503, statusMessage: 'Hosts temporarily unavailable', fatal: true })
	const list = (error.value ? [] : data.value?.list || []).map(mapStaff) as ReturnType<typeof mapStaff>[]
	return ids.flatMap(id => list.filter(item => item.id === id))
}

export async function useTravelUpdates(ids: number[], destinationId?: number, required = false) {
	const { mapMoment } = useMomentApi()
	if (!ids.length)
		return []
	const { data, error } = await useAPI<any>('member/moment/discover', {
		key: `wink-moments-${destinationId || 0}-${ids.join('-')}`,
		params: { ids: ids.join(','), destinationId, pageNo: 1, pageSize: ids.length },
	})
	if (required && (error.value || !Array.isArray(data.value?.list)))
		throw createError({ statusCode: 503, statusMessage: 'Story temporarily unavailable', fatal: true })
	const list: any[] = error.value ? [] : data.value?.list || []
	return ids.flatMap(id => list.filter(item => item.id === id && item.providerId)
		.map((item) => {
			const moment = mapMoment(item)
			// A short standalone opening line can serve as the headline for an editorial post.
			// Keep ordinary one-paragraph posts intact, including text-only updates.
			const heading = /^([^\r\n]{1,80})\r?\n[ \t]*\r?\n(?=\s*\S)/u.exec(moment.text)
			return {
				...moment,
				title: heading?.[1].trim() || '',
				text: heading ? moment.text.slice(heading[0].length).trimStart() : moment.text,
				author: String(item.userNickname || ''),
				avatar: String(item.userAvatar || ''),
				providerId: Number(item.providerId),
				destinationId: Number(item.destinationId),
			}
		}))
}

export type LocalStory = Awaited<ReturnType<typeof useTravelUpdates>>[number]
