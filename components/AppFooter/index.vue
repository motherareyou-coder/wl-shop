<script setup>
defineOptions({ name: 'AppFooter' })

const { t } = useI18n()
const { shortDomain, socialLinks, shopEntryEnabled, newsletterEnabled } = useRuntimeConfig().public
const supportEmail = useSupportEmail()

// 攻略分类：旅行页上和导航菜单（AppHeader）是同一个请求，不会多发一次
const { data: categoryTree } = useGuideCategories()

// 页脚导航只列站内真实存在的页面。旅行站与商城共用同一个商品列表。
// 文案和固定链接在 setup 阶段算好：翻译函数、地址函数只能在 setup 上下文里调用，
// 放进 computed 的话，分类数据晚到时会在渲染之外被重新求值而报错
const localePath = useLocalePath()
const servicesLinks = [
	{ label: $t('wink.destinations'), src: localePath('/destinations') },
	{ label: $t('tour.ctaNav.trip'), src: localePath('/custom') },
	{ label: $t('tour.nav.tripIdeas'), src: localePath('/case') },
	{ label: $t('tour.ctaNav.assistant'), src: localePath('/companion') },
	{ label: $t('tour.ctaNav.full'), src: localePath('/full') },
	{ label: $t('tour.nav.team'), src: localePath('/staff') },
]
if (shopEntryEnabled)
	servicesLinks.push({ label: t('iw.shop.shop'), src: localePath('/product-list') })
const allGuidesLink = { label: $t('tour.guideList.filterAll'), src: localePath('/articles') }
const supportLinks = [
	{ label: $t('footer.faq'), src: localePath('/#faq') },
	{ label: $t('footer.contactPlanner'), src: localePath('/custom#custom-form') },
]
const travelServicesLabel = $t('footer.travelServices')
const guidesLabel = $t('tour.nav.guides')
const supportLabel = $t('SUPPORT')
const columns = computed(() => [
	{
		label: travelServicesLabel,
		children: servicesLinks,
	},
	{
		label: guidesLabel,
		children: [
			allGuidesLink,
			// 一级攻略分类：与导航菜单共用同一个请求，接口异常时只剩「全部攻略」
			...flattenCategories(categoryTree.value).map(c => ({
				label: c.name,
				src: localePath(c.travelPath || `/articles?categoryId=${c.id}`),
			})),
		],
	},
	{
		label: supportLabel,
		children: supportLinks,
	},
])

// 社交账号：只显示运行时配置（NUXT_PUBLIC_SOCIAL_LINKS）里填了完整主页地址的，
// 没配置就不显示这一栏——不挂平台首页冒充官方账号
const socials = computed(() =>
	['facebook', 'youtube', 'instagram', 'twitter', 'tiktok']
		.map(name => ({ name, url: socialLinks?.[name] }))
		.filter(s => typeof s.url === 'string' && /^https?:\/\//.test(s.url)),
)

const email = ref('')
const field = ref()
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

// 版权年份：取当前年份，不再写死区间
const year = new Date().getFullYear()
</script>

<template>
	<footer class="site-footer">
		<div class="site-footer__content">
			<div class="site-container">
				<section class="site-footer__main">
					<nav class="site-footer__nav">
						<div
							v-for="item in columns"
							:key="item.label"
							class="nav__column"
						>
							<div class="column-section">
								<h3
									class="site-footer__title column-section__title"
								>
									{{ item.label }}
								</h3>
								<ul class="column-section__list">
									<li
										v-for="c in item.children"
										:key="c.src"
										class="column-section__item"
									>
										<nuxt-link
											:to="c.src"
											class="column-section__link"
										>
											{{ c.label }}
										</nuxt-link>
									</li>
								</ul>
							</div>
						</div>
					</nav>
					<div class="site-footer__aside">
						<!-- 社交账号：有真实主页地址才显示 -->
						<div v-if="socials.length" class="site-footer__follow">
							<h3 class="site-footer__title">
								{{ $t('Follow Us') }}
							</h3>
							<ul class="site-footer__follow-list">
								<li v-for="s in socials" :key="s.name" class="site-footer__follow-item">
									<nuxt-link
										class="site-footer__follow-link"
										:to="s.url"
										rel="noopener noreferrer"
										:aria-label="s.name"
									>
										<Icon :name="`icon:${s.name}`" />
									</nuxt-link>
								</li>
							</ul>
						</div>
						<NuxtLink v-if="shopEntryEnabled" class="mobile-shop-link" :to="$path('/product-list')">
							<IwIcon name="bag" />{{ t('iw.shop.shop') }}<IwIcon name="out" />
						</NuxtLink>
						<div v-if="newsletterEnabled" class="site-footer__connect">
							<h3 class="site-footer__title">
								{{ $t('iw.newsletter') }}
							</h3>
							<form class="site-footer__form" novalidate :aria-busy="busy" @submit.prevent="submit">
								<div class="site-footer__input">
									<input
										id="newsletter-email"
										ref="field"
										v-model="email"
										type="email"
										name="email"
										required
										autocomplete="email"
										:readonly="busy"
										:aria-invalid="state === 'invalid'"
										aria-describedby="newsletter-note newsletter-result"
										class="site-footer__email"
										:placeholder="$t('Enter email address')"
										:aria-label="$t('Enter email address')"
										@input="state = 'idle'"
									>
									<button
										type="submit"
										class="site-footer__submit"
										:disabled="busy"
										:aria-label="t('policies.subscribe')"
									>
										<IwIcon name="right" />
									</button>
								</div>
								<p id="newsletter-result" role="status">
									<template v-if="state === 'invalid'">
										{{ t('iw.invalidEmail') }}
									</template>
									<template v-else-if="busy">
										{{ t('policies.subscribing') }}
									</template>
									<template v-else-if="state === 'received'">
										{{ t('policies.subscribed') }}
									</template>
									<template v-else-if="state === 'failed'">
										{{ t('policies.subscriptionError') }}
									</template>
								</p>
								<p id="newsletter-note">
									{{ t('policies.subscriptionText') }}
									<NuxtLink :to="localePath('/privacy#email')" target="_blank" rel="noopener">
										{{ t('policies.unsubscribe') }}
									</NuxtLink>
								</p>
							</form>
						</div>
						<div v-else class="site-footer__connect">
							<h3 class="site-footer__title">
								{{ t('policies.contact') }}
							</h3>
							<a class="support-email" v-if="supportEmail" :href="`mailto:${supportEmail}`">{{ supportEmail }}</a>
						</div>
					</div>
				</section>
				<section class="site-footer__footer">
					<NuxtLink class="footer-logo" :to="$path('/')" aria-label="wink home">
						<BrandLogo on-dark />
					</NuxtLink>
					<div class="policy-links">
						<NuxtLink :to="localePath('/privacy')">
							{{ t('policies.privacy.title') }}
						</NuxtLink>
						<NuxtLink :to="localePath('/terms')">
							{{ t('policies.terms.title') }}
						</NuxtLink>
					</div>
					<div class="site-footer__legal">
						Copyright © {{ year }} {{ shortDomain }}. All rights reserved.
					</div>
				</section>
			</div>
		</div>
	</footer>
</template>

<style lang="scss">
@import url( './index.scss');
</style>

<style scoped>
.site-footer__connect a { color: var(--iw-paper); text-decoration: underline; text-underline-offset: 4px; }
.support-email { display: flex; min-height: var(--iw-target); align-items: center; font-size: var(--iw-small); overflow-wrap: anywhere; }
.site-footer__form p:not(:empty) { font-size: var(--iw-caption); line-height: 1.65; margin-top: var(--iw-space-2); color: var(--iw-paper); }
#newsletter-email { min-width: 0; min-height: var(--iw-target); }
#newsletter-email + button { display: grid; position: static; place-items: center; flex: none; min-height: var(--iw-target); min-width: var(--iw-target); color: var(--iw-paper); }
.policy-links { display: flex; flex-wrap: wrap; column-gap: var(--iw-space-4); font-size: var(--iw-small); }
.policy-links a { display: inline-flex; align-items: center; min-height: var(--iw-target); color: var(--iw-paper); }
.policy-links a:hover { text-decoration: underline; text-underline-offset: 4px; }
.mobile-shop-link { display: none; }
@media (max-width: 720px) {
	.mobile-shop-link { display: flex; width: 100%; align-items: center; gap: 10px; min-height: 52px; margin-bottom: 20px; color: var(--iw-paper); border-bottom: 1px solid #ffffff40; }
	.mobile-shop-link .ic:last-child { margin-left: auto; }
}
</style>
