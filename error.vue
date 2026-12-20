<script setup lang="ts">
import type { NuxtError } from '#app'
import river from '~/assets/images/iswink/jade-mist.webp'
import english from '~/locales/en-errors'

defineOptions({ name: 'SiteError' })
const props = defineProps<{ error: NuxtError }>()

// This screen must also work when the normal layout or one of its API calls failed.
const app = useNuxtApp()
const { shopEntryEnabled } = useRuntimeConfig().public
const code = computed(() => props.error?.statusCode || 500)
const pathname = useRequestURL().pathname
const section = computed(() => (props.error?.url || pathname).split(/[?#]/)[0].match(/^\/(?:en\/)?([^/]+)\//)?.[1])
const home = { path: '/', label: 'home' } as const
const trips = { path: '/case', label: 'trips' } as const

function missing() {
	switch (section.value) {
		case 'case': return { copy: 'trip', action: trips } as const
		case 'packages': return { copy: 'route', action: { path: '/packages', label: 'routes' } } as const
		case 'articles': return { copy: 'guide', action: { path: '/articles', label: 'guides' } } as const
		case 'staff': return { copy: 'host', action: { path: '/staff', label: 'hosts' } } as const
		case 'product':
		case 'bargin': return { copy: 'item', action: shopEntryEnabled ? { path: '/product-list', label: 'shop' } : home } as const
		default: return { copy: 'page', action: home } as const
	}
}

const state = computed(() => {
	const retry = { path: '', label: 'retry' } as const
	switch (code.value) {
		case 404: return missing()
		case 401: return { copy: 'signIn', action: { path: '/login', label: 'login' } } as const
		case 403: return { copy: 'restricted', action: home } as const
		case 410: return { copy: 'expired', action: home } as const
		case 429: return { copy: 'busy', action: retry } as const
		case 408:
		case 504: return { copy: 'timeout', action: retry } as const
		default: return code.value >= 500 ? { copy: 'unavailable', action: retry } as const : { copy: 'invalid', action: home } as const
	}
})

// Use only known destinations, never an error message, request URL or redirect parameter.
// Native links restart the app even when hydration failed. An empty href reloads the same document.
function destination(path: string) {
	if (!path)
		return ''
	if (app.$i18n)
		return $path(path)
	return path === '/' ? '/en' : `/en${path}`
}

const actions = computed(() => [state.value.action, state.value.action === home ? trips : home])
function label(key: keyof typeof english) {
	return app.$i18n?.t(`pageError.${key}`, { code: code.value }) ?? String(english[key]).replace('{code}', String(code.value))
}
function copy(key: 'title' | 'accent' | 'description') {
	const group = state.value.copy
	return app.$i18n?.t(`pageError.${group}.${key}`) ?? english[group][key]
}

useHead(() => ({
	title: `${copy('title')} ${copy('accent')}`,
	meta: [
		{ name: 'robots', content: 'noindex, nofollow' },
		{ name: 'description', content: copy('description') },
	],
}))
</script>

<template>
	<div class="iw recovery">
		<header class="iw-container recovery__header">
			<a class="iw-link" :href="destination('/')" :aria-label="label('home')">
				<BrandLogo />
			</a>
			<a class="iw-link" :href="destination('/custom')">
				{{ label('plan') }} <IwIcon name="out" />
			</a>
		</header>
		<main class="recovery__scene">
			<img class="recovery__river" :src="river" width="1962" height="801" alt="" fetchpriority="high">
			<div class="iw-container recovery__inner">
				<div class="recovery__copy">
					<p class="iw-label">
						<IwIcon name="compass" />{{ label('code') }}
					</p>
					<h1 class="iw-display">
						{{ copy('title') }} <em>{{ copy('accent') }}</em>
					</h1>
					<p class="iw-lead">
						{{ copy('description') }}
					</p>
					<div class="recovery__actions">
						<a v-for="(action, index) in actions" :key="action.label" :href="destination(action.path)" :class="index ? 'iw-link' : 'iw-action'">
							{{ label(action.label) }} <IwIcon v-if="!index" name="right" />
						</a>
					</div>
				</div>
				<span class="recovery__place"><IwIcon name="pin" />{{ label('place') }}</span>
			</div>
		</main>
	</div>
</template>

<style scoped>
.recovery {
	--edge: min(2.5vw, var(--iw-space-10));
	min-height: 100vh;
	min-height: 100svh;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	padding-bottom: var(--edge);
}
.recovery__header { display: flex; align-items: center; justify-content: space-between; min-height: var(--iw-bar); }
.recovery__scene {
	position: relative;
	isolation: isolate;
	overflow: hidden;
	display: flex;
	flex: 1;
	width: min(100% - 2 * var(--edge), 1810px);
	margin-inline: auto;
	border-radius: var(--iw-r-cover);
	background: var(--iw-mist);
}
.recovery__river, .recovery__scene::after {
	position: absolute;
	inset: 0;
	z-index: -1;
	width: 100%;
	height: 100%;
	pointer-events: none;
}
.recovery__river { object-fit: cover; object-position: 74% 60%; }
.recovery__scene::after {
	content: '';
	background: linear-gradient(90deg, var(--iw-mist), #eef5f2e8 28%, transparent 68%),
		radial-gradient(ellipse 38% 28% at 95% 100%, #103c35ce, transparent);
}
.recovery__inner {
	position: relative;
	display: flex;
	align-items: center;
	padding-block: var(--iw-section);
}
.recovery__copy { width: 53%; overflow-wrap: anywhere; }
.recovery__copy .iw-label, .recovery__place { display: flex; align-items: center; gap: var(--iw-space-3); }
.recovery__copy .iw-label { margin-bottom: var(--iw-space-5); }
.recovery__copy .iw-display { text-wrap: balance; }
.recovery__copy .iw-lead { max-width: min(100%, 42ch); color: var(--iw-muted); margin-top: var(--iw-space-4); }
.recovery__actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--iw-space-2) var(--iw-space-8); margin-top: var(--iw-space-8); }
.recovery__actions .iw-link { text-decoration: underline; text-underline-offset: .32em; }
.recovery__place { position: absolute; right: 0; bottom: var(--iw-space-8); font-size: var(--iw-small); color: var(--iw-surface); }
.recovery__place .ic { width: 18px; height: 18px; }
@media (max-width: 720px), (max-width: 1024px) and (orientation: portrait) {
	.recovery__inner { align-items: flex-start; padding-block: var(--iw-section) 52svh; }
	.recovery__copy { width: 100%; }
	.recovery__river { top: auto; height: min(65%, 62svh); object-position: 79% 60%; mask-image: linear-gradient(transparent, #000 34%); }
	.recovery__scene::after { background: linear-gradient(transparent 86%, #103c35cb); }
	.recovery__place { bottom: var(--iw-space-5); }
}
@media (max-width: 720px) {
	.recovery { --edge: var(--iw-space-3); }
	.recovery__inner { padding: var(--iw-space-10) var(--iw-space-2) max(13rem, 41svh); }
	.recovery__river { height: min(58%, max(14rem, 45svh)); }
	.recovery__copy .iw-label { margin-bottom: var(--iw-space-4); }
	.recovery__actions { margin-top: var(--iw-space-6); column-gap: var(--iw-space-5); }
	.recovery__place { right: var(--iw-space-2); }
}
@media (max-width: 410px) {
	.recovery__actions { flex-direction: column; align-items: stretch; gap: var(--iw-space-1); }
}
</style>
