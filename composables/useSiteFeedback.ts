// Element Plus renders messages outside the page layout. Apply the same theme there.
export function useSiteFeedback() {
	const app = useNuxtApp()
	return (message: string, type: 'info' | 'success' = 'info') => {
		if (import.meta.client && message)
			ElMessage({ message, type, customClass: 'iw iw-toast', grouping: true }, app.vueApp._context)
	}
}
