<script setup lang="ts">
import { destinationPhotos } from '~/config/destinations'
import { tourPackages } from '~/config/tour-packages'

defineOptions({ name: 'TravelPackages' })
definePageMeta({ layout: 'travel', title: 'Packages' })
const { t } = useI18n()
const { domain } = useRuntimeConfig().public
const route = useRoute()
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'packages' })
const plans = [
	{ label: 'custom', link: '/custom', icon: 'map', id: 'explorer' },
	{ label: 'host', link: '/companion', icon: 'person', id: 'companion' },
	{ label: 'full', link: '/full', icon: 'compass', id: 'premium' },
] as const
const routes = tourPackages.map(item => ({ ...item, cover: destinationPhotos.find(photo => photo.key === item.key) }))
const cover = destinationPhotos.find(photo => photo.key === 'hangzhou')
const questions = [0, 1, 2].map(n => ({
	q: t(`journeys.questions[${n}].q`),
	a: t(`journeys.questions[${n}].a`),
}))
useSEO({
	routeKey: 'packages',
	image: cover?.photo,
	breadcrumbs: [{ name: t('home'), url: `${domain}/en` }, { name: t('journeys.nav'), url: `${domain}${route.path}` }],
})
</script>

<template>
	<div>
		<IwPageIntro :label="t('journeys.label')" :title="t('journeys.heading')" :accent="t('journeys.accent')" :lead="t('journeys.intro')" :photo="cover?.photo">
			<div class="actions">
				<IwButton to="#routes" arrow>
					{{ t('journeys.see') }}
				</IwButton>
				<IwButton variant="link" to="#services">
					{{ t('journeys.choose') }}
				</IwButton>
			</div>
		</IwPageIntro>
		<IwSection id="routes" :title="t('journeys.routes')">
			<div class="iw-grid-cards routes">
				<IwCard v-for="item in routes" :key="item.slug" :to="$path(`/packages/${item.slug}`)" :title="t(`journeys.places.${item.key}.name`)" :action="t('journeys.cta')">
					<template #media>
						<TripPhoto v-if="item.cover" :src="item.cover.photo" :alt="item.cover.alt" sizes="(max-width:720px) 100vw, (max-width:1024px) 50vw, 33vw" />
						<span class="days">{{ t('journeys.duration', { n: item.days }) }}</span>
					</template>
					<p>{{ t(`journeys.places.${item.key}.stops`) }}</p>
				</IwCard>
			</div>
		</IwSection>
		<IwSection id="services" tone="mist" :title="t('journeys.services')" :intro="t('journeys.serviceIntro')">
			<div class="iw-grid-cards modes">
				<IwCard v-for="plan in plans" :id="`pkg-plan-${plan.id}`" :key="plan.label" :to="$path(plan.link)" :title="t(`journeys.${plan.label}`)">
					<IwIcon :name="plan.icon" />
					<p>{{ t(`journeys.${plan.label}Desc`) }}</p>
					<IwIcon name="out" />
				</IwCard>
			</div>
			<IwJourneyRequest />
		</IwSection>
		<IwFaq :questions="questions" />
	</div>
</template>

<style scoped>
.actions { margin-top:var(--iw-space-6); display:flex; align-items:center; gap:10px 24px; flex-wrap:wrap; }
.routes { row-gap:var(--iw-padding); }
.days { position:absolute; top:14px; left:14px; background:var(--iw-paper); color:var(--iw-ink); border-radius:30px; padding:6px 13px; font-size:var(--iw-small); font-weight:var(--iw-medium); }
p { color:var(--iw-muted); margin:6px 0; }
.modes { margin-bottom:var(--iw-padding); }
.modes .iw-card { padding:var(--iw-padding); border:1px solid var(--iw-border); border-radius:var(--iw-r-card); position:relative; gap:10px; }
.modes .iw-card:hover { background:var(--iw-paper); }
.modes .ic { color:var(--iw-brand); width:26px; height:26px; }
.modes .ic:first-of-type { order:-1; }
.modes .ic:last-child { position:absolute; top:var(--iw-padding); right:var(--iw-padding); }
:where(#services,#routes,.iw-card) { scroll-margin-top:90px; }
@media (min-width:1025px) {
	.iw-grid-cards { --iw-cols-cards:3; }
}
</style>
