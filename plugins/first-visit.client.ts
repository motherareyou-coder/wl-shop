import type { FirstVisit } from '~/utils/firstVisit'

export default defineNuxtPlugin(() => {
	const visit = useState<FirstVisit | undefined>('first-visit')
	const key = `wink.firstVisit.${useRuntimeConfig().public.tenantId}`
	let stored: FirstVisit | undefined
	try {
		stored = JSON.parse(sessionStorage.getItem(key) || 'null')
	}
	catch {
		// 隐私模式只使用本页内存。
	}
	if (stored && validVisit(stored)) {
		const { firstLandingPage, firstChannel, firstReferrer } = stored
		visit.value = { firstLandingPage, firstChannel, firstReferrer }
		return
	}
	visit.value = classifyVisit(new URL(location.href), document.referrer)
	if (visit.value) {
		try {
			sessionStorage.setItem(key, JSON.stringify(visit.value))
		}
		catch {
			// 无存储权限不影响咨询。
		}
	}
})
