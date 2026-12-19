<script setup lang="ts">
import { destinationPhotos } from '~/config/destinations'
import { planningGuides } from '~/config/planning-guides'

definePageMeta({ layout: 'travel', key: route => route.path })
const route = useRoute()
const guide = planningGuides.find(item => item.slug === route.params.slug)
if (!guide)
	throw createError({ statusCode: 404, statusMessage: 'Guide not found', fatal: true })

const { t, tm } = useI18n()
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'planning-guide', guide: guide.slug })
const base = `planning.${guide.key}`
const title = t(`${base}.title`)
const lead = t(`${base}.lead`)
const cover = destinationPhotos.find(p => p.key === guide.photo)
const sections = (tm(`${base}.sections`) as unknown[]).map((_, i) => `${base}.sections[${i}]`)
const checks = (tm(`${base}.checks`) as unknown[]).map((_, i) => t(`${base}.checks[${i}]`))
const done = ref<string[]>([])
const { domain } = useRuntimeConfig().public
const path = useLocalePath()
const items = [
	{ label: t('home'), to: '/' },
	{ label: t('iw.journal.all'), to: '/articles' },
	{ label: title },
]
useSEO({
	type: 'article',
	title,
	description: lead,
	article: { headline: title },
	image: cover?.photo,
	breadcrumbs: items.map(item => ({ name: item.label, url: domain + (item.to ? path(item.to) : route.path) })),
})
</script>

<template>
	<div>
		<IwBreadcrumb :items="items.slice(1)" />
		<article>
			<IwPageIntro :label="t(`${base}.label`)" :title="title" :lead="lead" :photo="cover?.photo" />
			<div class="iw-container reading">
				<div>
					<section v-for="key in sections" :key="key">
						<h2 class="iw-heading">
							{{ t(`${key}.heading`) }}
						</h2>
						<p>{{ t(`${key}.first`) }}</p>
						<p>{{ t(`${key}.second`) }}</p>
					</section>
					<section class="note">
						<h2 class="iw-label">
							{{ t('planning.example') }}
						</h2>
						<p>{{ t(`${base}.note`) }}</p>
					</section>
				</div>
				<aside>
					<h2 class="iw-title">
						{{ t('planning.checklist') }}
					</h2>
					<span role="status">{{ t('planning.checked', { done: done.length, total: checks.length }) }}</span>
					<label v-for="item in checks" :key="item">
						<input v-model="done" type="checkbox" :value="item">
						{{ item }}
					</label>
					<small>{{ t('planning.temporary') }}</small>
					<IwButton variant="link" :disabled="!done.length" @click="done = []">
						{{ t('planning.reset') }}
					</IwButton>
					<IwButton :to="path(guide.to)" arrow>
						{{ t(`${base}.action`) }}
					</IwButton>
				</aside>
			</div>
		</article>
		<IwSection tone="mist" :title="t('planning.next')" :action="t('iw.journal.all')" :to="path('/articles')">
			<IwPlanningCards :exclude="guide.key" />
		</IwSection>
	</div>
</template>

<style scoped>
.reading { display:grid; grid-template-columns:minmax(0, 69ch) minmax(320px, 386px); justify-content:center; align-items:start; gap:clamp(32px, 6vw, 108px); padding-block:calc(var(--iw-section) * .72) var(--iw-section); }
section + section { margin-top:var(--iw-space-10); }
.iw-heading { text-wrap:balance; font-size:clamp(1.65rem, 2.45vw, 2.35rem); }
p { margin-top:var(--iw-space-4); font-size:1.0625rem; line-height:1.8; }
.note, aside { border-radius:var(--iw-r-card); padding:var(--iw-padding); }
.note { background:var(--iw-sand); }
aside { background:var(--iw-mist); }
label { display:flex; align-items:baseline; gap:12px; min-height:var(--iw-target); padding-block:12px; border-top:1px solid var(--iw-border); cursor:pointer; }
input { appearance:auto; accent-color:var(--iw-brand); width:18px; height:18px; flex:none; align-self:flex-start; margin-top:3px; }
small, [role=status] { color:var(--iw-muted); font-size:var(--iw-small); display:block; margin:8px 0 16px; }
aside .iw-link { margin-bottom:12px; }
aside .iw-action { display:flex; width:100%; white-space:normal; text-align:center; }
@media (min-width:1025px) and (min-height:830px) {
	aside { position:sticky; top:100px; }
}
@media (max-width:1024px) {
	.reading { grid-template-columns:minmax(0, 69ch); }
}
</style>
