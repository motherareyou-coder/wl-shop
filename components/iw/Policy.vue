<script setup lang="ts">
const props = defineProps<{ kind: 'privacy' | 'terms' }>()
const { t, tm } = useI18n()
const { domain, supportEmail, serviceOperator, dataRetention } = useRuntimeConfig().public
const route = useRoute()
const path = useLocalePath()
const base = `policies.${props.kind}`
const title = t(`${base}.title`)
const other = props.kind === 'terms' ? 'privacy' : 'terms'
const sections = (tm(`${base}.sections`) as { more?: unknown }[]).map((section, index) => {
	const key = `${base}.sections[${index}]`
	return {
		id: t(`${key}.id`),
		title: t(`${key}.title`),
		text: t(`${key}.text`),
		more: section.more ? t(`${key}.more`) : '',
	}
})
useSEO({
	routeKey: props.kind,
	breadcrumbs: [{ name: t('home'), url: domain + path('/') }, { name: title, url: domain + route.path }],
})
</script>

<template>
	<article>
		<IwBreadcrumb :items="[{ label: title }]" />
		<IwPageIntro :label="t('policies.label')" :title="title" :lead="t(`${base}.lead`)" />
		<div class="iw-container policy">
			<nav :aria-label="t('policies.contents')">
				<p class="iw-label">
					{{ t('policies.contents') }}
				</p>
				<a v-for="section in sections" :key="section.id" :href="`#${section.id}`">{{ section.title }}</a>
				<a href="#contact">{{ t('policies.contact') }}</a>
			</nav>
			<div>
				<section v-for="section in sections" :id="section.id" :key="section.id" tabindex="-1">
					<h2 class="iw-heading">
						{{ section.title }}
					</h2>
					<p>{{ section.text }}</p>
					<p v-if="section.more">
						{{ section.more }}
					</p>
					<p v-if="props.kind === 'privacy' && section.id === 'requests' && dataRetention">
						{{ dataRetention }}
					</p>
				</section>
				<section id="contact" class="contact" tabindex="-1">
					<h2 class="iw-title">
						{{ t('policies.contact') }}
					</h2>
					<p v-if="serviceOperator">
						{{ t('policies.operator') }} · {{ serviceOperator }}
					</p>
					<p>{{ t('policies.help') }}</p>
					<a :href="`mailto:${supportEmail}`">{{ supportEmail }}</a>
					<IwButton variant="link" :to="path(`/${other}`)" arrow>
						{{ t(`policies.${other}.title`) }}
					</IwButton>
				</section>
			</div>
		</div>
	</article>
</template>

<style scoped>
.policy { display: grid; grid-template-columns: minmax(210px, 23rem) minmax(0, 66ch); justify-content: center; align-items: start; gap: clamp(32px, 6vw, 108px); padding-block: calc(var(--iw-section) * .65) var(--iw-section); }
nav, .contact { background: var(--iw-mist); border-radius: var(--iw-r-card); padding: var(--iw-padding); }
nav { position: sticky; top: calc(var(--header-height, 80px) + var(--iw-space-4)); }
.iw-label { margin-bottom: var(--iw-space-3); }
a { display: flex; align-items: center; min-height: var(--iw-target); color: var(--iw-brand); overflow-wrap: anywhere; }
nav a { padding-block: var(--iw-space-2); border-top: 1px solid var(--iw-border); font-size: var(--iw-small); }
a:hover, .contact a { text-decoration: underline; text-underline-offset: 4px; }
section { scroll-margin-top: calc(var(--header-height, 80px) + var(--iw-space-6)); }
section + section { margin-top: var(--iw-space-10); }
section p { margin-top: var(--iw-space-4); line-height: 1.8; overflow-wrap: anywhere; }
.iw-heading { font-size: clamp(1.5rem, 2.4vw, 2.25rem); }
@media (max-width: 1024px) { .policy { grid-template-columns: minmax(0, 66ch); } nav { position: static; } }
@media (max-height: 640px) { nav { position: static; } }
</style>
