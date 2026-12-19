// 站内编辑内容与后台文章分开维护，避免占用业务 ID。
export const planningGuides = [
	{ key: 'route', slug: 'first-trip-to-china', photo: 'beijing', to: '/packages/beijing' },
	{ key: 'quote', slug: 'compare-private-china-tour-quotes', photo: 'guilin', to: '/custom' },
	{ key: 'host', slug: 'when-to-book-a-local-host', photo: 'chengdu', to: '/companion' },
] as const
