import type { CaseShareVO } from '~/composables/useCaseShareApi'
import type { WinkDestination } from '~/composables/useTravelCatalog'

export function tripDisplayName(trip: CaseShareVO) {
	return (trip.title || '').split('·')[0].trim() || trip.title
}

export function tripStops(trip: CaseShareVO, cities: WinkDestination[]) {
	const ids = trip.destinationIds?.length ? trip.destinationIds : trip.categoryIds
	return cities.filter(city => ids?.includes(city.id))
}

export function tripCaption(trip: CaseShareVO, cities: WinkDestination[]) {
	return tripStops(trip, cities).map(city => city.name).join(' · ') || (trip.title || '').split('·').slice(1, -1).join(' · ').trim()
}
