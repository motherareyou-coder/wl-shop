<script setup lang="ts">
defineOptions({ name: 'AppTourBanner' })
// 轮播图片来自后台「首页」位置的轮播图（按排序值从大到小，第一张对应「私人定制」，第二张对应「当地陪同」），
// 说明文字来自后台文件表；后台没有配置时不显示图片，只保留底色。文案仍是这两项服务的界面文案
const banners = await useBanners(BANNER_POSITION.HOME)
const bannerMeta = await useFileMetaMap(banners.map(banner => banner.picUrl))
const slides = [
	{ key: 'tours', icon: 'map', url: $path('/custom') },
	{ key: 'hosts', icon: 'family', url: $path('/companion') },
].map((slide, i) => ({
	...slide,
	pic: banners[i]?.picUrl || '',
	alt: bannerMeta[banners[i]?.picUrl || '']?.alt || '',
	// 轮播图上配置了站内跳转地址时用它，否则用这两项服务的默认入口
	url: banners[i]?.url?.startsWith('/') ? $path(banners[i].url) : slide.url,
}))
// 头图是全宽大图：各档宽度由浏览器按屏幕自选，手机不用下整张原图。第一张铺满，第二张按样式只占右侧 65%
const { srcset: srcset0, onError: onError0, recover: recover0 } = usePhotoSource(() => slides[0].pic)
const { srcset: srcset1, onError: onError1, recover: recover1 } = usePhotoSource(() => slides[1].pic)
const shot0 = ref<HTMLImageElement>()
const shot1 = ref<HTMLImageElement>()
// 头图在首屏：服务端渲染时它可能在脚本接管前就已加载失败，那时没有 error 事件；挂载后补查一次
onMounted(() => {
	recover0(shot0.value)
	recover1(shot1.value)
})
const index = ref(0)
const active = computed(() => slides[index.value])
const playing = ref(false)
let start: Touch | undefined

watch(playing, (enabled, _, cleanup) => {
	if (!enabled)
		return
	const timer = window.setInterval(() => {
		if (!document.hidden)
			index.value = (index.value + 1) % slides.length
	}, 8000)
	cleanup(() => window.clearInterval(timer))
})
function select(i: number) {
	playing.value = false
	index.value = i
}
function swipe(event: TouchEvent) {
	if (!start)
		return
	const end = event.changedTouches[0]
	const dx = end.clientX - start.clientX
	if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5)
		select((index.value + (dx > 0 ? -1 : 1) + slides.length) % slides.length)
	start = undefined
}
</script>

<template>
	<section
		class="hero" :data-slide="index" :aria-label="$t('iw.services')"
		@touchstart.passive="start = $event.touches.length === 1 ? $event.touches[0] : undefined"
		@touchend.passive="swipe" @touchcancel="start = undefined"
		@focusin="!($event.target as HTMLElement).closest('.autoplay') && (playing = false)"
	>
		<div class="shots">
			<img v-if="slides[0].pic" ref="shot0" class="shot" :src="slides[0].pic" :srcset="srcset0 || undefined" sizes="min(95vw, 1810px)" :alt="slides[0].alt" :aria-hidden="index !== 0" fetchpriority="high" width="1962" height="801" referrerpolicy="no-referrer" @error="onError0">
			<img v-if="slides[1].pic" ref="shot1" class="shot" :src="slides[1].pic" :srcset="srcset1 || undefined" sizes="min(62vw, 1177px)" :alt="slides[1].alt" :aria-hidden="index !== 1" fetchpriority="low" width="1536" height="1024" referrerpolicy="no-referrer" @error="onError1">
		</div>
		<div class="hero-shade"></div>
		<div class="banner-box">
			<div class="hero-copy" :aria-live="playing ? 'off' : 'polite'" aria-atomic="true">
				<p class="eyebrow iw-label">
					<svg class="sunrise" viewBox="0 0 42 22" aria-hidden="true"><path d="M2 19h38M8 16a13 13 0 0 1 26 0M13 16l7-8 5 6 3-3 5 5M3 16h3M36 16h3" /></svg>
					{{ $t(`iw.${active.key}.label`) }}
				</p>
				<h1 class="iw-display" :aria-label="[$t(`iw.${active.key}.title`), $t(`iw.${active.key}.accent`)].join(' ')">
					{{ $t(`iw.${active.key}.title`) }}<br>
					<em>{{ $t(`iw.${active.key}.accent`) }}</em>
				</h1>
				<p class="lead iw-lead">
					{{ $t(`iw.${active.key}.lead`) }}
				</p>
				<IwButton :to="active.url" arrow>
					{{ $t(`iw.${active.key}.action`) }}
				</IwButton>
			</div>
			<div class="controls">
				<div class="selector">
					<button v-for="(slide, i) in slides" :key="slide.key" class="iw-tab" type="button" :aria-pressed="index === i" @click="select(i)">
						<IwIcon :name="slide.icon" />
						{{ $t(`iw.${slide.key}.tab`) }}
					</button>
				</div>
				<button class="iw-icon autoplay" type="button" :aria-label="$t(playing ? 'iw.pause' : 'iw.play')" @click="playing = !playing">
					<IwIcon :name="playing ? 'pause' : 'play'" />
				</button>
			</div>
			<span class="place"><IwIcon name="pin" />{{ $t(`iw.${active.key}.place`) }}</span>
		</div>
	</section>
</template>

<style scoped>
.controls, .selector, .place, .hero .eyebrow { display: flex; align-items: center; }
.hero .sunrise { stroke: currentColor; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.shot { object-fit: cover; }
.hero {
	position: relative; isolation: isolate; overflow: hidden; margin: auto;
	width: min(95%, 1810px); border-radius: var(--iw-r-cover); background: var(--iw-mist);
	touch-action: pan-y pinch-zoom;
}
.shots, .shot, .hero-shade { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; }
.shot { object-position: 76% 55%; transition: opacity var(--iw-slow) var(--iw-ease); }
.shot:nth-child(2) { width: 65%; margin-left: auto; object-position: 70% 40%; mask-image: linear-gradient(90deg,transparent,#000 28%); }
.shot[aria-hidden=true] { opacity: 0; }
.hero-shade { background: linear-gradient(90deg,#f6faf5e0 0%,#f3f7f19e 31%,transparent 59%),radial-gradient(ellipse 34% 21% at 90% 100%,#0a2c26a1,transparent); }
.hero[data-slide="1"] .hero-shade { background: linear-gradient(90deg,#f2f5eb 18%,#f2f5ebf5 39%,transparent 69%),radial-gradient(ellipse 34% 18% at 90% 100%,#06271fa3,transparent); }
.banner-box {
	width: min(83vw, 1510px); margin: auto; min-height: clamp(515px,39.6vw,720px);
	position: relative; display: flex; align-items: center; padding: 56px 0 112px;
}
.hero-copy { width: min(54%, 760px); }
.hero .eyebrow { gap: 12px; color: var(--iw-brand); font-size: clamp(11px,.8vw,14px); margin-bottom: 23px; }
.sunrise { width: 37px; height: 22px; stroke-width: 1.65; }
.hero h1 em { display: inline-block; margin-top: .04em; vertical-align: top; }
.hero .lead { width: min(27em, 92%); margin: 17px 0 28px; color: #26423f; }
.hero .iw-action { padding-inline: 26px; gap: 26px; font-size: .95rem; }
.controls, .place { position: absolute; bottom: 29px; }
.controls { gap: 22px; left: 0; }
.selector { gap: 20px; border-bottom: 1px solid #183d3729; }
.selector .ic { width: 18px; height: 18px; }
.controls .iw-tab { font-size: .84375rem; }
.controls .autoplay { border: 1px solid #4769625e; }
.autoplay .ic { width: 14px; height: 14px; }
.place { bottom: 38px; right: -1.5vw; color: #fff; text-shadow: 0 1px 6px #102623a1; font-size: .8125rem; font-weight: var(--iw-medium); gap: 7px; }
.place .ic { width: 16px; height: 16px; }
@media screen and (min-width: 1025px) and (max-width: 1440px) {
	.hero .lead { font-size: clamp(1rem,1.21vw,1.125rem); }
}
@media screen and (min-width: 721px) and (max-width: 1024px) {
	.hero { width: calc(100% - 40px); }
	.banner-box { width: calc(100% - 72px); min-height: clamp(490px,61vw,540px); padding: 40px 0 105px; }
	.hero-copy { width: 62%; }
	.hero .lead { max-width: 43vw; }
	.hero-shade { background: linear-gradient(90deg,#f7faf4e8 8%,#f7faf4b8 36%,transparent 72%),radial-gradient(ellipse 35% 17% at 91% 100%,#0a201ea8,transparent); }
	.hero[data-slide="1"] .hero-shade { background: linear-gradient(90deg,#f3f7f1 33%,#f3f7f1cc 46%,transparent 72%); }
	.controls, .selector { gap: 16px; }
}
@media screen and (max-width: 720px) {
	.hero { width: calc(100% - 24px); }
	.banner-box { width: calc(100% - 36px); align-items: start; min-height: clamp(555px,72svh,706px); padding: 28px 0 260px; }
	.hero-copy { width: 100%; }
	.hero .eyebrow { margin-bottom: 15px; font-size: .625rem; gap: 9px; letter-spacing: .105em; }
	.sunrise { width: 30px; height: 17px; }
	.hero .lead { width: 100%; max-width: 26em; font-size: clamp(.9rem,3.8vw,1rem); margin: 13px 0 19px; }
	.hero .iw-action { padding-inline: 21px; font-size: var(--iw-small); gap: 18px; }
	.hero .shot { top: auto; height: 62%; object-position: 84% center; }
	.hero .shot:nth-child(2) { height: 49%; width: 100%; object-position: 56% center; mask-image: linear-gradient(transparent,#000 20%); }
	.hero .hero-shade, .hero[data-slide="1"] .hero-shade { background: linear-gradient(180deg,#eff5f2 38%,#eff5f2de 46%,transparent 66%,transparent 84%,#14362c61); }
	.controls { left: -9px; width: min(100% + 18px,365px); bottom: 11px; border-radius: 44px; gap: 4px; padding: 3px 5px 3px 7px; background: #fdfefaf5; }
	.selector { flex: 1; justify-content: space-evenly; gap: 2px; border: 0; }
	.controls .iw-tab { font-size: clamp(.75rem,3.14vw,.83rem); gap: 6px; letter-spacing: -.02em; white-space: nowrap; }
	.controls .iw-tab::after { bottom: 2px; }
	.selector .ic { width: 15px; height: 15px; }
	.place { display: none; }
}
</style>
