<script setup lang="ts">
import { destinationPhotos } from '~/config/destinations'
import { getPackage, tourPackages } from '~/config/tour-packages'

defineOptions({ name: 'PackageDetail' })
definePageMeta({ layout: 'travel', title: 'Package Detail', key: route => route.path })
const route = useRoute()
const { t } = useI18n()
const { domain } = useRuntimeConfig().public
const trip = getPackage(route.params.id)
if (!trip)
	throw createError({ statusCode: 404, statusMessage: 'Itinerary not found', fatal: true })
const path = useLocalePath()
if (route.params.id !== trip.slug)
	await navigateTo({ path: path(`/packages/${trip.slug}`), query: route.query, hash: route.hash }, { redirectCode: 301, replace: true })
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'package-detail', package_id: trip.id })
const base = `journeys.places.${trip.key}`
const title = t(`${base}.title`)
const lead = t(`${base}.lead`)
const cover = destinationPhotos.find(p => p.key === trip.key)
const related = tourPackages[trip.id % tourPackages.length]
const photo = destinationPhotos.find(p => p.key === related.key)
const items = [
	{ label: t('home'), to: '/' },
	{ label: t('journeys.nav'), to: '/packages' },
	{ label: t(`${base}.name`) },
]
const stages = Array.from({ length: trip.sections }, (_, i) => {
	const stage = `${base}.blocks[${i}]`
	const n = t(`${stage}.n`)
	return { when: t(n.includes('–') ? 'journeys.days' : 'journeys.day', { n }), title: t(`${stage}.heading`), body: t(`${stage}.body`) }
})
const references: Record<string, [string, string]> = {
	silkroad: ['UNESCO · Mogao Caves', 'https://whc.unesco.org/en/list/440/'],
	tibet: ['GOV.UK · Tibet travel advice for British travellers', 'https://www.gov.uk/foreign-travel-advice/china/regional-risks'],
	yunnan: ['UNESCO · Old Town of Lijiang', 'https://whc.unesco.org/en/list/811/'],
	hangzhou: ['UNESCO · Classical Gardens of Suzhou', 'https://whc.unesco.org/en/list/813/'],
	beijing: ['The Palace Museum', 'https://intl.dpm.org.cn/index.html'],
}
const reference = references[trip.key]
useSEO({
	routeKey: 'packageDetail',
	title,
	description: lead,
	image: cover?.photo,
	type: 'article',
	article: { headline: title },
	breadcrumbs: items.map(item => ({ name: item.label, url: domain + (item.to ? path(item.to) : route.path) })),
})
</script>

<template>
	<div>
		<IwBreadcrumb :items="items.slice(1)" />
		<header class="iw-container trip">
			<div class="intro">
				<p class="iw-label">
					{{ t('journeys.example') }} · {{ t('journeys.duration', { n: trip.days }) }}
				</p>
				<h1 class="iw-display">
					{{ title }}
				</h1>
				<p class="iw-lead">
					{{ lead }}
				</p>
				<IwButton to="#tailor" arrow>
					{{ t('journeys.plan') }}
				</IwButton>
			</div>
			<figure v-if="cover">
				<TripPhoto :src="cover.photo" :alt="cover.alt" eager />
				<figcaption>{{ t(`${base}.stops`) }}</figcaption>
			</figure>
		</header>
		<section class="schedule">
			<div class="iw-container columns">
				<div>
					<h2 class="iw-heading">
						{{ t('journeys.outline') }}
					</h2>
					<p>{{ t('journeys.flex') }}</p>
					<ol>
						<li v-for="stage in stages" :key="stage.when">
							<span class="iw-label">{{ stage.when }}</span>
							<div>
								<h3 class="iw-title">
									{{ stage.title }}
								</h3>
								<p>{{ stage.body }}</p>
							</div>
						</li>
					</ol>
				</div>
				<aside>
					<div class="note">
						<IwIcon name="compass" />
						<h2 class="iw-title">
							{{ t('journeys.change') }}
						</h2>
						<p>{{ t(`${base}.tip`) }}</p>
						<a v-if="reference" class="iw-link" :href="reference[1]" rel="noopener noreferrer">{{ reference[0] }} <IwIcon name="out" /></a>
					</div>
					<IwJourneyRequest id="tailor" :journey="trip.slug" />
				</aside>
			</div>
		</section>
		<div class="iw-container next">
			<NuxtLink class="continue" :to="$path(`/packages/${related.slug}`)">
				<TripPhoto v-if="photo" :src="photo.photo" :alt="photo.alt" sizes="140px" />
				<div>
					<p class="iw-label">
						{{ t('journeys.other') }}
					</p><h2 class="iw-title">
						{{ t(`journeys.places.${related.key}.title`) }}
					</h2>
				</div>
				<IwIcon name="right" />
			</NuxtLink>
			<IwButton variant="outline" :to="$path('/packages')">
				{{ t('journeys.see') }}
			</IwButton>
		</div>
	</div>
</template>

<style scoped>
.trip,.columns { display:grid; grid-template-columns:minmax(0, 1fr) minmax(0,1.12fr); align-items:center; gap:clamp(32px,5vw,86px); padding-block:var(--iw-section); }
.trip { padding-top:var(--iw-padding); }
.intro { display:grid; gap:20px; justify-items:start; }
.iw-display { font-size:clamp(2.25rem,4.4vw,4.8rem); text-wrap:balance; }
figure { position:relative; margin:0; }
figure img { width:100%; aspect-ratio:1.15; object-fit:cover; border-radius:var(--iw-r-cover); }
figcaption { padding-top:12px; font-size:var(--iw-small); color:var(--iw-muted); }
.schedule { background:var(--iw-mist); }
.columns { grid-template-columns:minmax(0,1.65fr) minmax(330px,1fr); align-items:start; }
ol { margin:var(--iw-padding) 0 0; padding:0; list-style:none; }
li { display:grid; grid-template-columns:minmax(90px,21%) 1fr; gap:14px; border-top:1px solid var(--iw-border); padding:26px 0; }
li .iw-label { margin-top:4px; }
.columns p { color:var(--iw-muted); margin:10px 0 0; line-height:1.7; }
.note { padding-bottom:28px; }
.note > .ic { color:var(--iw-brand); width:32px; height:32px; margin-bottom:14px; }
.note a { margin-top:8px; white-space:normal; }
#tailor { scroll-margin-top:100px; }
.next,.continue { display:flex; align-items:center; gap:20px; }
.next { justify-content:space-between; padding-block:var(--iw-section); flex-wrap:wrap; }
.continue { color:inherit; }
.continue:hover { color:var(--iw-brand); }
.continue img { flex:none; width:132px; height:96px; object-fit:cover; border-radius:var(--iw-r-card); }
.continue .ic { flex:none; }
.next p { margin-bottom:8px; }
@media(max-width:1024px) {
	.columns { grid-template-columns:minmax(0,1fr); }
	aside { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:var(--iw-gutter); }
}
@media(max-width:720px) {
	.trip,li,aside { grid-template-columns:minmax(0,1fr); gap:16px; }
	.trip { gap:26px; }
	figure img { aspect-ratio:1.45; }
	.continue { gap:12px; }
	.continue img { width:80px; height:86px; }
	.note { padding:0; }
}
</style>
