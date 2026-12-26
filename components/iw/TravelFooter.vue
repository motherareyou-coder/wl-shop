<script setup lang="ts">
defineOptions({ name: 'IwTravelFooter' })
const { shopEntryEnabled } = useRuntimeConfig().public
const support = useSupportEmail()
const { socials, email, field, state, busy, submit, newsletterEnabled } = useFooterContact()
const sections = [
	{ title: 'chinaLinks', links: [['destinations', '/destinations'], ['route', '/case'], ['tips', '/articles'], ['local', '/stories']] },
	{ title: 'travel', links: [['privateTrips', '/custom'], ['full', '/full'], ['hosts', '/staff'], ['join', '/staff/apply']] },
	{ title: 'support', links: [['how', '/how-it-works'], ['help', '/help']] },
]
</script>

<template>
	<footer class="travel-footer">
		<div class="foot-wrap">
			<div class="columns">
				<div>
					<NuxtLink :to="$path('/')" class="brand" :aria-label="$t('explore.home')">
						<BrandLogo />
					</NuxtLink>
					<p>{{ $t('explore.tagline') }}</p>
					<IwButton variant="link" :to="$path('/custom')" arrow>
						{{ $t('iw.tours.action') }}
					</IwButton>
				</div>
				<div v-for="group in sections" :key="group.title" class="column">
					<h3>{{ $t(`explore.${group.title}`) }}</h3>
					<NuxtLink v-for="[key, url] in group.links" :key="url" :to="$path(url)">
						{{ $t(`explore.${key}`) }}
					</NuxtLink>
					<template v-if="group.title === 'support'">
						<NuxtLink :to="$path('/user/my-travel')">
							{{ $t('iw.member.title') }}
						</NuxtLink>
						<a v-if="support" :href="`mailto:${support}`">{{ $t('explore.report') }}</a>
					</template>
					<NuxtLink v-if="group.title === 'travel' && shopEntryEnabled" :to="$path('/product-list')">
						{{ $t('iw.shop.shop') }}
					</NuxtLink>
				</div>
			</div>
			<div v-if="socials.length || newsletterEnabled" class="contact-options">
				<div v-if="socials.length" class="socials">
					<a v-for="account in socials" :key="account.name" class="iw-icon" :href="account.url" :aria-label="account.name" rel="noopener noreferrer">
						<Icon :name="`icon:${account.name}`" />
					</a>
				</div>
				<form v-if="newsletterEnabled" class="site-footer__form" novalidate :aria-busy="busy" @submit.prevent="submit">
					<label for="newsletter-email">{{ $t('iw.newsletter') }}</label>
					<div class="subscribe">
						<input id="newsletter-email" ref="field" v-model="email" class="iw-input" name="email" type="email" autocomplete="email" required :readonly="busy" :placeholder="$t('Enter email address')" :aria-invalid="state === 'invalid'" aria-describedby="newsletter-note newsletter-result" @input="state = 'idle'">
						<button type="submit" class="iw-icon" :disabled="busy" :aria-label="$t('policies.subscribe')">
							<IwIcon name="right" />
						</button>
					</div>
					<p id="newsletter-result" role="status">
						<template v-if="state === 'invalid'">
							{{ $t('iw.invalidEmail') }}
						</template>
						<template v-else-if="busy">
							{{ $t('policies.subscribing') }}
						</template>
						<template v-else-if="state === 'received'">
							{{ $t('policies.subscribed') }}
						</template>
						<template v-else-if="state === 'failed'">
							{{ $t('policies.subscriptionError') }}
						</template>
					</p>
					<p id="newsletter-note">
						{{ $t('policies.subscriptionText') }}
						<NuxtLink :to="$path('/privacy#email')" target="_blank" rel="noopener">
							{{ $t('policies.unsubscribe') }}
						</NuxtLink>
					</p>
				</form>
			</div>
			<div class="legal">
				<span>© {{ new Date().getFullYear() }} wink</span>
				<a v-if="support" class="support-email" :href="`mailto:${support}`">{{ support }}</a>
				<NuxtLink :to="$path('/privacy')">
					{{ $t('explore.privacy') }}
				</NuxtLink>
				<NuxtLink :to="$path('/terms')">
					{{ $t('explore.terms') }}
				</NuxtLink>
			</div>
		</div>
	</footer>
</template>

<style scoped>
.travel-footer { background: var(--iw-mist); padding: 55px 0 22px; }
.foot-wrap { width: min(1280px, 90%); margin-inline: auto; }
.columns { display: grid; grid-template-columns: 1.55fr repeat(3, minmax(0, 1fr)); gap: 4vw; padding-bottom: 38px; }
.columns h3 { font-size: 16px; font-weight: 710; margin-bottom: 12px; }
.column a { display: flex; align-items: center; min-height: 36px; font-size: 14px; color: var(--iw-muted); width: fit-content; }
.brand { display: block; width: 145px; }
.brand :deep(img), .brand :deep(svg) { display: block; width: 100%; height: auto; }
.columns p { max-width: 290px; color: var(--iw-muted); font-size: 14px; margin: 18px 0 8px; }
.contact-options, .socials, .subscribe { display: flex; align-items: center; gap: 10px; }
.contact-options { flex-wrap: wrap; justify-content: space-between; padding-bottom: 22px; }
.site-footer__form { width: min(100%, 420px); }
.site-footer__form p { font-size: var(--iw-caption); }
.site-footer__form a { text-decoration: underline; }
.subscribe { margin: 8px 0; }
.subscribe input { flex: 1; min-width: 0; }
.subscribe button { color: var(--iw-surface); background: var(--iw-brand); }
.legal { display: flex; align-items: center; flex-wrap: wrap; gap: 12px 24px; padding-top: 18px; border-top: 1px solid var(--iw-border); font-size: 13px; color: var(--iw-muted); }
.legal span { margin-right: auto; }
a:hover { color: var(--iw-brand); text-decoration: underline; }
@media (max-width: 1024px) {
	.columns { grid-template-columns: repeat(3, 1fr); }
	.columns > div:first-child { grid-column: 1/-1; }
	.columns p { max-width: 520px; }
	.column a { min-height: 44px; }
}
@media (max-width: 720px) {
	.travel-footer { padding: 38px 0 28px; }
	.foot-wrap { width: calc(100% - 36px); }
	.columns { grid-template-columns: repeat(2, 1fr); gap: 24px 12px; padding-bottom: 20px; }
	.columns > div:last-child { grid-column: 1/-1; display: grid; grid-template-columns: 1fr 1fr; column-gap: 12px; }
	.columns h3 { margin-bottom: 5px; grid-column: 1/-1; }
	.legal { gap: 12px 18px; }
	.legal span { flex-basis: 100%; }
	.column a { font-size: 13px; }
}
</style>
