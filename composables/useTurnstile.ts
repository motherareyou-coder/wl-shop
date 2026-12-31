import type { TurnstileChallenge } from '~/types/turnstile'

// 对照业务后端 TurnstileConfiguration。每次写入单独验证，刷新登录令牌后重发也不能复用旧票据。
const actions = new Map([
	['member/auth/account-login', 'login'],
	['member/auth/email-sms-Login', 'email_login'],
	['member/auth/email-account-register', 'register'],
	['member/auth/send-sms-email-code', 'send_code'],
	['member/user/update-password', 'password'],
	['member/user/reset-password', 'reset_password'],
	['travel/consultation/create', 'consultation'],
	['travel/inquiry/create', 'inquiry'],
	['travel/escort-inquiry/create', 'host_request'],
	['member/service-provider/apply', 'host_apply'],
	['member/service-provider/update-mine', 'host_update'],
	['member/moment/comment', 'story_comment'],
	['member/moment/create', 'story_create'],
	['promotion/case-share/comment', 'trip_comment'],
	['promotion/case-share/create', 'trip_story'],
	['crm/clue/create-email-subscription', 'newsletter'],
	['travel/after-sale/create', 'support_create'],
	['travel/after-sale/action', 'support_action'],
])

export function useTurnstile() {
	const { turnstileEnabled, turnstileSiteKey, apiBaseProxyPath } = useRuntimeConfig().public
	const challenge = shallowRef<TurnstileChallenge>()
	const notify = useSiteFeedback()
	const app = useNuxtApp()

	async function verify(request: string | Request, method?: string) {
		if (!import.meta.client || import.meta.dev || !turnstileEnabled || !['POST', 'PUT'].includes(method || ''))
			return
		const url = typeof request === 'string' ? request : request.url
		const path = url.split('?')[0]
		const action = actions.get(path.startsWith(`${apiBaseProxyPath}/`) ? path.slice(apiBaseProxyPath.length + 1) : path)
		if (!action)
			return
		const token = turnstileSiteKey && !challenge.value && await new Promise<string | undefined>((resolve) => {
			const finish = (result?: string) => {
				if (challenge.value?.finish !== finish)
					return
				challenge.value = undefined
				resolve(result)
			}
			challenge.value = { action, finish }
		})
		if (!token) {
			const message = app.$i18n.t('iw.auth.verifyFailed')
			notify(message)
			throw new Error(message)
		}
		return token
	}
	return { challenge, verify }
}
