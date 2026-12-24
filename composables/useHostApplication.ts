interface HostProfile {
	id: number
	auditStatus: number
	status: number
	nickname: string
	avatar?: string
	intro?: string
	role?: string
	baseLocation?: string
	years?: number
	cities?: string
	languages?: string
	serviceTypes?: string
	skills?: string
	specialties?: string
	lifePhotos?: string
}

export type HostApplicationInput = Omit<HostProfile, 'id' | 'auditStatus' | 'status'>

const providerUrl = 'member/service-provider'

export function useHostApplication(memberId: number) {
	return useAPI<HostProfile | null>(`${providerUrl}/get-mine`, {
		key: `host-application-${memberId}`,
	})
}

export function saveHostApplication(body: HostApplicationInput, updating: boolean) {
	if (updating)
		return $api<boolean>(`${providerUrl}/update-mine`, { method: 'put', body })
	return $api<number>(`${providerUrl}/apply`, { method: 'post', body })
}

export function withdrawHostApplication() {
	return $api<boolean>(`${providerUrl}/cancel-mine`, { method: 'delete' })
}
