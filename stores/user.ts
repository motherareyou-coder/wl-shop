import { defineStore } from 'pinia'
import type { AuthToken, UserInfo } from '~/types'

/** 本会话已执行过邮箱归集的账号（避免每次 getInfo 重复请求） */
let boundEmailFor: number | null = null
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/

export const useUserStore = defineStore('UserStore', {
	state: () => {
		return {
			id: null,
			info: null as unknown as UserInfo,
			accessToken: '',
			refreshToken: '',
			// expiresTime: useLocalStorage('expires-time', ''),
			needAddCart: false,
		} as unknown as UserInfo
	},
	getters: {
		user(): UserInfo {
			return this.info || {}
		},
	},
	actions: {
		getInfo() {
			const nuxtApp = useNuxtApp()
			return (this.accessToken
				? nuxtApp
					.$api<UserInfo>('member/user/get')
				: Promise.reject(new Error('未登录')))
				.then((res: UserInfo) => {
					this.info = res
					this.id = res.id
					// 登陆时将临时购物车的数据通过接口加入购物车
					this.needAddCart && useCartStore().addToBackEnd()
					this.needAddCart = false
					this.bindAnonymousInquiries()
					return res
				})
				.catch(() => this.reset(false))
		},
		/**
		 * 匿名诉求归集（设计文档 product-spec-travel-escort-service §2.1）：
		 * 游客以邮箱提交的诉求 member_user_id 为空，登录后用账号邮箱调 bind-email，
		 * 后端把该邮箱下未归属的诉求挂到当前账号（幂等，仅在浏览器端执行）。
		 * 注册流程把登录标识存在 account 列、email 列可能为空，故 email 为空时回退用形如邮箱的 account
		 */
		bindAnonymousInquiries() {
			if (!import.meta.client)
				return
			const info = this.info as UserInfo & { account?: string } | null
			const email = (info?.email || '').trim()
				|| (EMAIL_RE.test(info?.account || '') ? info!.account.trim() : '')
			if (!this.id || !email || boundEmailFor === this.id)
				return
			boundEmailFor = this.id
			useNuxtApp()
				.$api('travel/inquiry/bind-email', { method: 'post', params: { email } })
				.catch(() => {})
		},
		setToken({ accessToken, refreshToken, expiresTime }: AuthToken) {
			this.accessToken = accessToken
			this.refreshToken = refreshToken
			// this.expiresTime = expiresTime
			if (import.meta.client) {
				localStorage.setItem('access-token', accessToken)
				localStorage.setItem('refresh-token', refreshToken)
				// localStorage.setItem('expires-time', `${time}`)
			}
		},
		logout() {
			const nuxtApp = useNuxtApp()
			return nuxtApp
				.$api('member/auth/logout', { method: 'post' })
				.then(() => {
					this.reset()
				})
		},
		reset(b = true) {
			this.$reset()
			b && useCartStore().clearCart()
			this.accessToken = ''
			this.refreshToken = ''
			// this.expiresTime = ''
			if (import.meta.client) {
				localStorage.removeItem('access-token')
				localStorage.removeItem('refresh-token')
			// localStorage.removeItem('expires-time')
			}
		},
	},
	hydrate(state) {
		// 在这种情况下，我们可以完全忽略初始状态
		// 因为我们想从浏览器中读取数值。
		state.accessToken = useLocalStorage('access-token', '').value
		state.refreshToken = useLocalStorage('refresh-token', '').value
	},
	persist: {
		// 必须存到cookie，否则ssr模式下页面重新渲染时accessToken不存在会触发redirect
		pick: ['accessToken'],
		// storage: import.meta.client ? localStorage : undefined,
	},
})
