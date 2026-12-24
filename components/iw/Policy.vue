<script setup lang="ts">
const props = defineProps<{ kind: 'privacy' | 'terms' }>()
const { t, tm } = useI18n()
const { domain, serviceOperator, dataRetention } = useRuntimeConfig().public
const supportEmail = useSupportEmail()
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
	<article class="iw-container policy-page">
		<IwBreadcrumb :items="[{ label: title }]" />
		<IwPageIntro :label="t('policies.label')" :title="title" :lead="t(`${base}.lead`)" />
		<div class="policy">
			<nav class="policy-toc" :aria-label="t('policies.contents')">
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
					<a v-if="supportEmail" :href="`mailto:${supportEmail}`">{{ supportEmail }}</a>
					<IwButton variant="link" :to="path(`/${other}`)" arrow>
						{{ t(`policies.${other}.title`) }}
					</IwButton>
				</section>
			</div>
		</div>
	</article>
</template>

<style scoped>
.policy-page {
	--contents-width: min(31vw, 23rem);
	--policy-gap: clamp(32px, 6vw, 108px);
	max-width: calc(var(--contents-width) + var(--policy-gap) + 66ch);
}
.policy-page .trail, .policy-page :deep(.intro .iw-container) { width: 100%; }
.policy-page .intro {
	--iw-display: clamp(2rem, 4.3vw, 3.25rem);
	width: 100%;
	background: transparent;
	border-radius: 0;
	border-bottom: 1px solid var(--iw-border);
}
.policy-page :deep(.intro .copy) { padding-block: var(--iw-gutter) var(--iw-padding); }
.policy {
	display: grid;
	grid-template-columns: var(--contents-width) minmax(0, 1fr);
	align-items: start;
	gap: var(--policy-gap);
	padding-block: var(--iw-padding) var(--iw-section);
}
/* 面包屑同样是 nav，只有章节目录随正文吸顶。 */
.policy-toc, .contact { background: var(--iw-mist); border-radius: var(--iw-r-card); padding: var(--iw-padding); }
.policy-toc { position: sticky; top: calc(var(--header-height, 80px) + var(--iw-space-4)); }
.policy-toc .iw-label { margin-bottom: var(--iw-space-3); }
a { display: flex; align-items: center; min-height: var(--iw-target); color: var(--iw-brand); overflow-wrap: anywhere; }
.policy-toc a { padding-block: var(--iw-space-2); border-top: 1px solid var(--iw-border); font-size: var(--iw-small); }
a:hover, .contact a { text-decoration: underline; text-underline-offset: 4px; }
section { scroll-margin-top: calc(var(--header-height, 80px) + var(--iw-space-6)); }
section + section { margin-top: var(--iw-space-10); }
section p { margin-top: var(--iw-space-4); line-height: 1.8; overflow-wrap: anywhere; }
.iw-heading { font-size: clamp(1.5rem, 2.4vw, 2.25rem); }
@media (max-width: 1024px) {
	.policy-page { max-width: 66ch; }
	.policy { grid-template-columns: minmax(0, 1fr); gap: var(--iw-space-8); }
}
@media (max-width: 720px) {
	.policy-page .intro { --iw-display: clamp(1.875rem, 9vw, 2.5rem); }
}
@media (max-width: 1024px), (max-height: 640px) {
	.policy-toc { position: static; }
}
</style>
