<script setup lang="ts">
defineOptions({ name: 'AppTourBanner' })

const [banners, destinations] = await Promise.all([useBanners(BANNER_POSITION.HOME), useDestinations()])
const slides = banners.filter(item => item.picUrl)
const meta = await useFileMetaMap(slides.map(item => item.picUrl))
const index = ref(0)
const active = computed(() => slides[index.value])
const destination = computed(() => destinations.find(item => item.id === active.value?.destinationId))
const link = computed(() => {
	if (destination.value)
		return destinationPath(destination.value)
	const url = active.value?.url || ''
	return /^\/[a-z0-9-]+(?:[/?#]|$)/i.test(url) ? url : ''
})
const playing = ref(false)
const reduced = ref(false)
const failed = ref<number[]>([])
const clip = ref<HTMLVideoElement>()
const paused = ref(false)
let media: MediaQueryList | undefined
let start: Touch | undefined
function preference() {
	reduced.value = !!media?.matches
	playing.value = !reduced.value
}
function visibility() {
	paused.value = document.hidden
}
onMounted(() => {
	media = window.matchMedia('(prefers-reduced-motion: reduce)')
	preference()
	visibility()
	media.addEventListener('change', preference)
	document.addEventListener('visibilitychange', visibility)
})
onBeforeUnmount(() => {
	media?.removeEventListener('change', preference)
	document.removeEventListener('visibilitychange', visibility)
})
const running = computed(() => playing.value && !paused.value)
watch([running, clip], ([play, video]) => {
	if (!video)
		return
	if (play)
		video.play().catch(() => {})
	else
		video.pause()
}, { flush: 'post' })
watch([running, index], ([run], _, cleanup) => {
	if (!run || slides.length < 2)
		return
	const timer = window.setTimeout(() => index.value = (index.value + 1) % slides.length, 10000)
	cleanup(() => window.clearTimeout(timer))
})
function select(i: number) {
	if (!slides.length)
		return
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
</script>

<template>
	<section
		class="hero" :aria-label="$t('iw.services')"
		@touchstart.passive="start = $event.touches.length === 1 ? $event.touches[0] : undefined"
		@touchend.passive="swipe" @touchcancel="start = undefined"
		@focusin="!($event.target as HTMLElement).closest('.controls') && (playing = false)"
	>
		<Transition name="scenery">
			<div v-if="active" :key="active.id" class="scenery" :class="{ running }">
				<TripPhoto
					:src="active.picUrl" :alt="active.altText || meta[active.picUrl]?.alt || active.title"
					eager sizes="min(95vw, 1810px)" class="shot"
				/>
				<video
					v-if="active.videoUrl && !reduced && !failed.includes(active.id)"
					ref="clip" class="clip" :src="active.videoUrl" :poster="active.picUrl"
					muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"
					@error="failed.push(active.id)"
				></video>
			</div>
		</Transition>
		<div class="shade"></div>
		<div class="copy">
			<p v-if="$t('iw.tours.label')" class="iw-label">
				<IwIcon name="map" /> {{ $t('iw.tours.label') }}
			</p>
			<h1 class="iw-display">
				{{ $t('iw.tours.title') || $t('iw.tours.action') }}
				<em v-if="$t('iw.tours.accent')">{{ $t('iw.tours.accent') }}</em>
			</h1>
			<p v-if="$t('iw.tours.lead')" class="iw-lead">{{ $t('iw.tours.lead') }}</p>
			<div class="actions">
				<IwButton :to="$path('/custom')" arrow>{{ $t('iw.tours.action') }}</IwButton>
				<IwButton :to="$path('/staff')" variant="outline">{{ $t('wink.findHost') }}</IwButton>
			</div>
		</div>
		<div v-if="active" class="controls">
			<div v-if="slides.length > 1 || !reduced" class="switch">
				<template v-if="slides.length > 1">
					<button
						v-for="(scene, i) in slides" :key="scene.id" type="button"
						:aria-label="scene.altText || scene.title || String(i + 1)" :aria-pressed="index === i"
						@click="select(i)"
					><span></span></button>
				</template>
				<button v-if="!reduced" class="iw-icon" type="button" :aria-label="$t(playing ? 'iw.pause' : 'iw.play')" @click="playing = !playing">
					<IwIcon :name="playing ? 'pause' : 'play'" />
				</button>
			</div>
			<NuxtLink v-if="link" :to="$path(link)" class="place">
				<IwIcon name="pin" /> {{ destination?.name || active.title }} <IwIcon name="right" />
			</NuxtLink>
			<span v-else-if="active.title" class="place"><IwIcon name="pin" /> {{ active.title }}</span>
		</div>
	</section>
</template>

<style scoped>
.hero {
	position: relative; isolation: isolate; overflow: hidden; margin: auto;
	width: min(95%, 1810px); border-radius: var(--iw-r-cover); background: var(--iw-mist);
	touch-action: pan-y pinch-zoom; display: flex; align-items: center;
	min-height: clamp(510px, 39vw, 715px); padding: 58px 6% 105px;
}
.scenery, .shade, .shot, .clip { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.scenery { z-index: -2; }
.shot, .clip { object-fit: cover; object-position: 68% 52%; }
.shot { animation: drift 14s ease-in-out alternate infinite paused; }
.running .shot { animation-play-state: running; }
@keyframes drift { to { transform: scale(1.065); } }
.scenery-enter-active, .scenery-leave-active { transition: opacity .8s ease; }
.scenery-enter-from, .scenery-leave-to { opacity: 0; }
.shade { z-index: -1; background: linear-gradient(90deg,#f4f8f1eb 0%,#f4f8f1b5 30%,#f4f8f100 66%); }
.copy { max-width: min(48%, 37rem); text-shadow: 0 1px 16px #fff7; }
.iw-label, .actions, .controls, .place, .switch { display: flex; align-items: center; gap: 10px; }
.iw-label { margin-bottom: 18px; }
em { display: block; color: var(--iw-brand); }
.iw-lead { margin: 20px 0 28px; max-width: 43ch; }
.actions { flex-wrap: wrap; text-shadow: none; margin-top: 24px; }
.actions .iw-action--outline { background: #fff9; }
.controls { position: absolute; inset: auto 4% 24px 6.3%; justify-content: space-between; }
.switch, .place { padding: 0 12px; background: #fff9; border-radius: 32px; backdrop-filter: blur(10px); gap: 0; }
.switch { max-width: 62%; overflow: auto; }
.switch button { display: grid; place-items: center; flex: none; width: 44px; height: 44px; }
.switch span { width: 28px; height: 3px; border-radius: 3px; background: #143c3436; }
.switch [aria-pressed=true] span { background: var(--iw-brand); }
.place { margin-left: auto; gap: 6px; min-height: 44px; font-size: var(--iw-small); background: #102f2acf; color: white; }
.place .ic { width: 16px; }
@media (max-width: 1024px) {
	.hero { width: calc(100% - 40px); padding-inline: 5%; }
	.copy { max-width: 65%; }
	.shade { background: linear-gradient(90deg,#f4f8f1ef,#f4f8f1ab 47%,transparent 82%); }
}
@media (max-width: 720px) {
	.hero { width: calc(100% - 24px); align-items: start; padding: 30px 20px 248px; min-height: 560px; }
	.copy { max-width: 100%; }
	.iw-lead { font-size: 1rem; margin: 12px 0; }
	.actions { margin-top: 18px; }
	.shade { background: linear-gradient(180deg,#f6f9f2f5 5%,#f6f9f2c9 43%,transparent 80%); }
	.shot, .clip { object-position: 64% center; }
	.controls { inset: auto 12px 14px; flex-wrap: wrap-reverse; }
	.switch { padding-inline: 4px; max-width: 100%; }
	.place { font-size: .75rem; }
}
@media (prefers-reduced-motion: reduce) {
	.shot { animation: none; }
	.scenery-enter-active, .scenery-leave-active { transition: none; }
}
</style>
