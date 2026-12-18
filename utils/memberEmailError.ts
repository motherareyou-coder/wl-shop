export function memberEmailError(value: string, t: (key: string) => string) {
	const email = value.trim()
	if (!email)
		return t('iw.auth.emailRequired')
	return /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/.test(email) ? '' : t('iw.invalidEmail')
}
