// Both footers use the same configured profiles and opt-in subscription endpoint.
export function useFooterContact() {
	const { socialLinks, newsletterEnabled } = useRuntimeConfig().public
	const links = socialLinks as Record<string, string> | undefined
	const socials = computed(() =>
		['facebook', 'youtube', 'instagram', 'twitter', 'tiktok']
			.map(name => ({ name, url: links?.[name] }))
			.filter(s => typeof s.url === 'string' && /^https?:\/\//.test(s.url)),
	)

	const email = ref('')
	const field = ref<HTMLInputElement>()
	const state = ref('idle')
	const busy = computed(() => state.value === 'sending')
	async function submit() {
		if (!newsletterEnabled || busy.value)
			return
		if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.value.trim())) {
			state.value = 'invalid'
			field.value?.focus()
			return
		}
		state.value = 'sending'
		try {
			await $api('crm/clue/create-email-subscription', {
				method: 'post',
				body: { email: email.value.trim() },
			})
			email.value = ''
			state.value = 'received'
		}
		catch {
			state.value = 'failed'
		}
	}
	return { socials, email, field, state, busy, submit, newsletterEnabled }
}
