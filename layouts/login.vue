<script setup lang="ts">
import river from '~/assets/images/iswink/jade-mist.webp'

defineOptions({ name: 'LoginLayout' })
const year = new Date().getFullYear()
const route = useRoute()
const router = useRouter()
const home = $path('/')
const restricted = [$path('/login'), $path('/forgetPassword'), $path('/user')]
function publicPath(value: unknown) {
	const target = accountReturn(value, '')
	const path = target.split(/[?#]/)[0]
	return restricted.some(base => path === base || path.startsWith(`${base}/`)) ? '' : target
}
const back = computed(() => publicPath(route.query.redirect) || home)
function goBack() {
	const previous = publicPath(router.options.history.state.back)
	if (previous)
		router.back()
	else
		router.replace(back.value)
}
</script>

<template>
	<div class="iw access">
		<header class="iw-container">
			<NuxtLink :to="$path('/')" :aria-label="$t('iw.auth.home')">
				<BrandLogo />
			</NuxtLink>
			<div class="access__tools">
				<button type="button" class="iw-link access__back" @click="goBack">
					<IwIcon name="right" /> {{ $t('iw.auth.back') }}
				</button>
				<LanguageSelect />
			</div>
		</header>
		<main class="iw-grid iw-container">
			<aside>
				<TripPhoto :src="river" :alt="$t('iw.tours.alt')" eager />
				<div>
					<p class="iw-display">
						{{ $t('iw.auth.quote') }} <em>{{ $t('iw.auth.quoteAccent') }}</em>
					</p>
					<p class="place">
						<IwIcon name="pin" /> {{ $t('iw.auth.location') }}
					</p>
				</div>
			</aside>
			<div class="access__content">
				<slot></slot>
			</div>
		</main>
		<footer class="iw-container">
			{{ $t('iw.auth.notice', { year }) }}
		</footer>
	</div>
</template>

<style scoped>
.access { min-height: 100dvh; display: flex; flex-direction: column; }
header { min-height: var(--iw-bar); display: flex; align-items: center; justify-content: space-between; }
.access__tools { display: flex; align-items: center; gap: var(--iw-space-3); }
.access__back { font-size: var(--iw-small); }
.access__back .ic { transform: rotate(180deg); }
header a { display: flex; align-items: center; min-height: var(--iw-target); }
main { flex: 1; background: var(--iw-surface); border: 1px solid var(--iw-border); border-radius: var(--iw-r-cover); overflow: hidden; }
aside { position: relative; isolation: isolate; display: flex; align-items: end; grid-column: span 6; padding: clamp(32px, 4vw, 72px); min-height: min(680px, 72vh); color: var(--iw-surface); background: var(--iw-pine); }
aside img, aside::before { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 69% center; z-index: -2; }
aside::before { content: ''; z-index: -1; background: linear-gradient(0deg, #0a302ceb, transparent 65%); }
.iw-display { font-size: min(4.2vw, 4rem); }
.iw-display em { display: block; color: inherit; }
.place { display: flex; align-items: center; gap: 8px; margin-top: 24px; font-size: var(--iw-small); }
.access__content { grid-column: span 6; align-self: center; padding: var(--iw-padding); width: min(100%, 530px); margin-inline: auto; }
footer { padding-block: 20px; font-size: var(--iw-small); color: var(--iw-muted); }
@media (min-width: 721px) and (max-width: 1024px) {
	aside { grid-column: span 5; }
	.access__content { grid-column: span 7; padding-left: 0; }
}
@media (max-width: 720px) {
	main.iw-grid { gap: 0; align-content: start; flex: none; }
	aside { height: clamp(108px, 30vw, 170px); min-height: 0; padding: 14px 18px; }
	aside img { object-position: 65% 56%; }
	aside .iw-display { font-size: clamp(1.35rem, 5.5vw, 2rem); }
	aside::before { background: linear-gradient(90deg, #0a302cd9, transparent 90%); }
	.place { display: none; }
	footer { text-align: center; }
}
</style>
