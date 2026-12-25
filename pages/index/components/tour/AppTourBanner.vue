<script setup lang="ts">
import wallPoster from '~/assets/images/iswink/home/great-wall.jpg'
import wallFilm from '~/assets/images/iswink/home/great-wall.mp4?url'
import snowPoster from '~/assets/images/iswink/home/palace-winter.jpg'
import riverPoster from '~/assets/images/iswink/jade-mist.webp'
import { createSceneryPainter } from '~/utils/homeScenery'

defineOptions({ name: 'AppTourBanner' })

const { t } = useI18n()
const [banners, destinations] = await Promise.all([useBanners(BANNER_POSITION.HOME), useDestinations()])
const covers = banners.filter(item => item.picUrl)

interface Scene {
	key: string
	photo: string
	mobilePhoto?: string
	video?: string
	weather?: 'snow' | 'river'
	caption: string
	alt: string
	link?: string
}

// 老版的两张服务入口图共用新的风景主题。专题换图、视频、指定地点和停用均以运营配置为准。
const serviceCovers = covers.length === 2
	&& covers[0].picUrl.endsWith('/banner/home-private-tours.jpg') && covers[0].url === '/custom'
	&& covers[1].picUrl.endsWith('/banner/home-local-hosts.jpg') && covers[1].url === '/companion'
	&& covers.every(cover => !cover.videoUrl && !cover.destinationId && !cover.altText && cover.h5PicUrl === cover.picUrl)

const meta = await useFileMetaMap(serviceCovers ? [] : covers.map(item => item.picUrl))

function landscape(key: 'greatWall' | 'palace' | 'river', city: string, photo: string, weather?: Scene['weather']): Scene {
	const place = destinations.find(item => item.name.toLowerCase() === city)
	const caption = [t(`wink.home.${key}`), place?.name].filter(Boolean).join(' · ')
	return { key, caption, alt: caption, photo, weather, link: place && destinationPath(place) }
}

const slides: Scene[] = serviceCovers
	? [
			{ ...landscape('greatWall', 'beijing', wallPoster), video: wallFilm },
			landscape('palace', 'beijing', snowPoster, 'snow'),
			landscape('river', 'guilin', riverPoster, 'river'),
		]
	: covers.map((item) => {
		const destination = destinations.find(d => d.id === item.destinationId)
		return {
			key: String(item.id),
			photo: item.picUrl,
			mobilePhoto: item.h5PicUrl !== item.picUrl ? item.h5PicUrl : undefined,
			video: item.videoUrl,
			alt: item.altText || meta[item.picUrl]?.alt || item.title,
			caption: destination?.name || item.title,
			link: destination ? destinationPath(destination) : /^\/[a-z0-9-]+(?:[/?#]|$)/i.test(item.url) ? item.url : '',
		}
	})

const hero = ref<HTMLElement>()
const clip = ref<HTMLVideoElement>()
const canvas = ref<HTMLCanvasElement>()
const index = ref(0)
const active = computed(() => slides[index.value])
const failed = ref<string[]>([])
const playing = ref(false)
const onScreen = ref(false)
const tabVisible = ref(false)
const reduced = ref(false)
const running = computed(() => playing.value && onScreen.value && tabVisible.value)
let start: Touch | undefined
let elapsed = 0
const duration = 8500

function select(i: number) {
	if (!slides.length)
		return
	elapsed = 0
	hero.value?.style.setProperty('--progress', '0')
	index.value = (i + slides.length) % slides.length
}

function swipe(event: TouchEvent) {
	if (!start)
		return
	const end = event.changedTouches[0]
	const dx = end.clientX - start.clientX
	if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5)
		select(index.value + (dx > 0 ? -1 : 1))
	start = undefined
}

onMounted(() => {
	const media = window.matchMedia('(prefers-reduced-motion: reduce)')
	function preference() {
		reduced.value = media.matches
		playing.value = !media.matches
	}
	function visibility() {
		tabVisible.value = !document.hidden
	}
	const observer = new IntersectionObserver(([entry]) => {
		onScreen.value = entry.isIntersecting
	})
	observer.observe(hero.value!)
	media.addEventListener('change', preference)
	document.addEventListener('visibilitychange', visibility)
	preference()
	visibility()
	onBeforeUnmount(() => {
		observer.disconnect()
		media.removeEventListener('change', preference)
		document.removeEventListener('visibilitychange', visibility)
	})
})

// 同一时钟控制进度、转场和天气。暂停时保留镜头进度，离开视口不再解码视频或绘制画面。
watch([running, index, clip, canvas], ([run, , video, layer], _, cleanup) => {
	if (!run || !active.value) {
		video?.pause()
		return
	}
	if (video) {
		video.muted = true
		video.play().catch(() => {})
	}
	const paint = layer && active.value.weather && createSceneryPainter(layer, active.value.weather)
	let last = performance.now()
	let frame = 0
	function tick(now: number) {
		const delta = now - last
		if (delta >= 1000 / 30) {
			elapsed += delta
			last = now
			if (slides.length > 1 && elapsed >= duration) {
				select(index.value + 1)
				return
			}
			hero.value?.style.setProperty('--progress', String(Math.min(1, elapsed / duration)))
			paint?.(elapsed / 1000)
		}
		frame = requestAnimationFrame(tick)
	}
	if (paint || slides.length > 1)
		frame = requestAnimationFrame(tick)
	cleanup(() => {
		cancelAnimationFrame(frame)
		video?.pause()
	})
}, { flush: 'post' })
</script>

<template>
	<section
		ref="hero" class="hero" :aria-label="$t('iw.services')"
		@touchstart.passive="start = $event.touches.length === 1 ? $event.touches[0] : undefined"
		@touchend.passive="swipe" @touchcancel="start = undefined"
		@focusin="!($event.target as HTMLElement).closest('.controls') && (playing = false)"
	>
		<div v-if="active" class="landscapes">
			<Transition name="fade">
				<div :key="active.key" class="scenery" :class="[active.key, { running }]">
					<picture class="shot">
						<source v-if="active.mobilePhoto" media="(max-width: 720px)" :srcset="active.mobilePhoto">
						<TripPhoto :src="active.photo" :alt="active.alt" eager sizes="min(95vw, 1810px)" />
					</picture>
					<video
						v-if="active.video && !reduced && !failed.includes(active.key)"
						ref="clip" class="clip" :src="active.video" :poster="active.photo"
						muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"
						@error="failed.push(active.key)"
					></video>
					<canvas v-if="active.weather && !reduced" ref="canvas" aria-hidden="true"></canvas>
				</div>
			</Transition>
		</div>
		<div class="copy">
			<p v-if="$t('iw.tours.label')" class="iw-label">
				<svg width="37" height="22" viewBox="0 0 42 22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
					<path d="M2 19h38M8 16a13 13 0 0 1 26 0M13 16l7-8 5 6 3-3 5 5M3 16h3M36 16h3" />
				</svg>
				{{ $t('iw.tours.label') }}
			</p>
			<h1 class="iw-display">
				{{ $t('iw.tours.title') || $t('iw.tours.action') }}
				<template v-if="$t('iw.tours.accent')">
					<br><em>{{ $t('iw.tours.accent') }}</em>
				</template>
			</h1>
			<p v-if="$t('iw.tours.lead')" class="iw-lead">
				{{ $t('iw.tours.lead') }}
			</p>
			<div class="actions">
				<IwButton :to="$path('/custom')" arrow>
					{{ $t('iw.tours.action') }}
				</IwButton>
				<IwButton :to="$path('/staff')" variant="link">
					<IwIcon name="family" />{{ $t('wink.findHost') }}<IwIcon name="out" />
				</IwButton>
			</div>
		</div>
		<div v-if="active" class="controls" role="group" :aria-label="$t('wink.home.landscapes')">
			<NuxtLink v-if="active.link && active.caption" :to="$path(active.link)" class="place">
				<IwIcon name="pin" /><span>{{ active.caption }}</span>
			</NuxtLink>
			<span v-else-if="active.caption" class="place"><IwIcon name="pin" />{{ active.caption }}</span>
			<div class="switch">
				<template v-if="slides.length > 1">
					<button
						v-for="(scene, i) in slides" :key="scene.key" type="button"
						:aria-label="scene.caption || scene.alt || String(i + 1)" :aria-pressed="index === i" @click="select(i)"
					>
						<span></span>
					</button>
				</template>
				<button v-if="!reduced && (slides.length > 1 || active.video)" class="iw-icon" type="button" :aria-label="$t(playing ? 'iw.pause' : 'iw.play')" @click="playing = !playing">
					<IwIcon :name="playing ? 'pause' : 'play'" />
				</button>
			</div>
		</div>
	</section>
</template>

<style scoped>
.hero {
	position: relative;
	isolation: isolate;
	overflow: hidden;
	margin: auto;
	width: min(95%, 1810px);
	border-radius: var(--iw-r-cover);
	background: var(--iw-mist);
	touch-action: pan-y pinch-zoom;
}
.landscapes, .scenery, .scenery > *, .scenery::after, .landscapes::after {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
}
.landscapes { z-index: -1; isolation: isolate; }
.scenery { background: var(--iw-mist); }
.shot img, .clip { width: 100%; height: 100%; object-fit: cover; }
.scenery::after {
	content: '';
	background: linear-gradient(90deg, rgb(238 245 242 / 85%) 4%, rgb(253 252 248 / 80%) 22%, rgb(248 250 247 / 66%) 36%, transparent 55%);
}
/* 远山延伸到文案下面，镜头移动时左侧保持静止。 */
.greatWall::before {
	content: '';
	position: absolute;
	inset: -3% 48% -3% -3%;
	background: url('~/assets/images/iswink/home/great-wall.jpg') right 4% / 256% auto no-repeat;
	filter: blur(3px);
}
.greatWall .shot, .greatWall .clip {
	left: auto;
	width: 70%;
	mask-image: linear-gradient(90deg, transparent, black 27%);
}
.palace .shot {
	left: auto;
	width: 81%;
	mask-image: linear-gradient(90deg, transparent, black 21%);
}
.greatWall .shot img, .greatWall .clip { object-position: 52% 23%; }
.palace .shot img { object-position: center 77%; }
.river .shot img { object-position: 75% 52%; }
.river::after { background: linear-gradient(90deg, rgb(238 245 242 / 48%), rgb(253 252 248 / 16%) 33%, transparent 53%); }
.landscapes::after {
	content: '';
	background: radial-gradient(ellipse 42% 34% at 88% 102%, rgb(7 28 27 / 87%) 0%, rgb(8 29 28 / 68%) 48%, transparent 98%);
}
.copy {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	justify-content: center;
	min-height: clamp(434px, 32.4vw, 600px);
	width: min(83vw, 1510px);
	margin: auto;
	padding: 40px 0;
	overflow-wrap: anywhere;
}
.copy .iw-label { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; }
.copy .iw-display { max-width: 53%; }
.copy em { display: inline-block; vertical-align: top; margin-top: .04em; }
.copy .iw-lead { max-width: min(26em, 48%); margin-top: 16px; color: var(--iw-ink); text-wrap: balance; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 32px; margin-top: 24px; }
.actions .iw-action { font-size: .9375rem; padding-inline: 26px; gap: 24px; }
.actions .iw-link { color: var(--iw-pine); font-size: .9375rem; }
.actions .iw-link .ic:first-child { width: 21px; height: 21px; }
.actions .iw-link .ic:last-child { width: 15px; height: 15px; }
.controls, .place, .switch, .switch button { display: flex; align-items: center; }
.controls {
	position: absolute;
	right: 2.8%;
	bottom: 20px;
	max-width: 44%;
	gap: 16px;
	color: var(--iw-surface);
}
.place {
	gap: 6px;
	min-width: 0;
	min-height: var(--iw-target);
	color: inherit;
	font-size: var(--iw-small);
	font-weight: var(--iw-medium);
	text-shadow: 0 1px 6px var(--iw-pine);
}
.place span { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.place .ic { flex: none; width: 16px; height: 16px; }
a.place:hover { text-decoration: underline; text-underline-offset: 4px; }
.switch { flex: 0 1 auto; min-width: 0; max-width: 100%; }
.switch button[aria-pressed] { min-width: 0; }
.switch button {
	padding: 0;
	justify-content: center;
	color: inherit;
	cursor: pointer;
	background: transparent;
	width: var(--iw-target);
	height: var(--iw-target);
	border: 0;
}
.controls :focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
.switch button span { width: calc(100% - 6px); height: 3px; border-radius: 3px; background: #ffffff60; }
.switch button:hover span, .switch [aria-pressed=true] span { background: #ffffff9e; }
.switch [aria-pressed=true] span::after {
	content: '';
	display: block;
	height: 100%;
	border-radius: inherit;
	background: currentColor;
	transform-origin: left;
	transform: scaleX(var(--progress, 1));
}
.switch .iw-icon { margin-left: 10px; border-radius: 50%; border: 1px solid #ffffffad; background: #0f2b293d; }
.switch .iw-icon:hover { color: inherit; background: #0f2b2999; }
@media (prefers-reduced-motion: no-preference) {
	.fade-enter-active { transition: opacity .68s ease; }
	.fade-leave-active { transition: opacity .68s ease-in; }
	.fade-enter-from, .fade-leave-to { opacity: 0; }
}
@media (min-width: 1200px) and (max-height: 879px) {
	.copy { min-height: clamp(390px, 50vh, 438px); padding-block: 30px; }
	.copy .iw-label { margin-bottom: 12px; }
	.actions { margin-top: 20px; }
}
@media (max-width: 1199px) {
	.copy { width: 86%; }
	.copy .iw-lead { max-width: 365px; }
	.scenery::after { background: linear-gradient(90deg, #eef5f2ee 3%, #fdfcf8c9 34%, transparent 70%); }
}
@media (max-width: 1024px) {
	.copy { min-height: 430px; padding-bottom: 74px; }
	.scenery::after { background: linear-gradient(90deg, #eef5f2ed 3%, #fdfcf8d6 38%, #fdfcf8a1 55%, transparent 77%); }
	.copy .iw-display { max-width: 63%; }
	.actions { gap: 18px; }
	.controls { bottom: 14px; max-width: 74%; }
	.landscapes::after { background: radial-gradient(ellipse 60% 36% at 83% 108%, #071c1bee 0%, #081d1cab 45%, transparent 100%); }
}
@media (max-width: 720px) {
	.hero { width: calc(100% - 24px); }
	.landscapes { inset: auto 0 0; height: clamp(232px, 57vw, 320px); }
	.greatWall::before, .landscapes::after { display: none; }
	.greatWall .shot, .greatWall .clip, .palace .shot { width: 100%; mask-image: none; }
	.scenery::after { background: linear-gradient(180deg, var(--iw-mist), transparent 26%, transparent 55%, #092526cf); }
	.copy { width: 100%; min-height: 0; padding: 28px 22px clamp(219px, 52vw, 300px); }
	.copy .iw-display { max-width: 100%; font-size: clamp(35px, 10.8vw, 56px); }
	.copy .iw-lead { margin-top: 12px; font-size: 16px; line-height: 1.55; text-wrap: pretty; max-width: 420px; }
	.copy .iw-label { margin-bottom: 14px; gap: 10px; font-size: 11px; }
	.actions { margin-top: 18px; gap: 6px 14px; }
	.actions .iw-action { padding-inline: 18px; gap: 10px; font-size: 14px; }
	.actions .iw-link { gap: 6px; font-size: 14px; min-height: 44px; }
	.actions .iw-link .ic:first-child { display: none; }
	.controls { bottom: 8px; left: 15px; right: 12px; max-width: none; gap: 6px; }
	.place { font-size: 12px; line-height: 1.3; margin-right: auto; gap: 4px; }
	.switch .iw-icon { margin-left: 3px; }
	.switch { max-width: 51%; }
}
@media (prefers-reduced-motion: reduce) {
	.switch [aria-pressed=true] span::after { transform: none; }
}
</style>
