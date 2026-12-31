export interface TurnstileChallenge {
	action: string
	finish: (token?: string) => void
}

export interface TurnstileWidget {
	render: (target: HTMLElement, options: {
		'sitekey': string
		'action': string
		'size': 'normal' | 'compact'
		'language': string
		'retry': 'never'
		'callback': (token: string) => void
		'error-callback': () => boolean
		'expired-callback': () => void
		'timeout-callback': () => void
	}) => string
	remove: (id: string) => void
}

declare global {
	interface Window {
		turnstile?: TurnstileWidget
	}
}
