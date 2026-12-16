import en from './en'

// 站点只服务英语客户，当前只加载英文语言包。
// 日后需要中文站时：放开下面两行 zh，并在 nuxt.config.ts 的 i18n.locales 里放开 zh 配置。
// import zh from './zh'

export default defineI18nConfig(() => ({
	legacy: false,
	locale: 'en',
	messages: {
		en,
		// zh,
	},
}))
