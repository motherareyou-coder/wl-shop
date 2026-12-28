<script setup lang="ts">
defineOptions({ name: 'IwSupport' })
const props = defineProps<{ mode: 'how' | 'help' }>()
const { t } = useI18n()
const route = useRoute()
const { domain } = useRuntimeConfig().public
const help = props.mode === 'help'
const [destinations, questions, support] = await Promise.all([
	useDestinations(),
	help ? useFaqList('home') : Promise.resolve([]),
	useTravelSupportConfig(),
])
const { data: config, error, pending, refresh } = support
const cover = destinations.find(place => place.picUrl)
const links = help
	? [
			['exploring', 'allDestinations', '/destinations'],
			['booked', 'askHost', '/companion'],
			['proposal', 'review', '/user/my-travel?tab=preorder'],
			['problem', 'report', '/user/travel-support'],
		]
	: [
			['itineraryHelp', 'request', '/custom'],
			['agencyHelp', 'explore', '/case'],
			['hostHelp', 'meetHosts', '/staff'],
			['change', 'help', '/user/travel-support'],
		]
const title = t(`explore.${props.mode}`)
const description = t(`explore.${props.mode}Intro`)
useSEO({
	title,
	description,
	breadcrumbs: [{ name: t('explore.home'), url: domain }, { name: title, url: domain + route.path }],
})
</script>

<template>
	<div class="itinerary f-page f-info">
		<header class="f-lead">
			<div class="eyebrow">
				wink · {{ t('explore.support') }}
			</div>
			<h1>{{ title }}</h1>
			<p>{{ description }}</p>
			<figure v-if="cover">
				<TripPhoto :src="cover.picUrl" :alt="cover.name" eager sizes="(max-width: 860px) 0px, 42vw" />
			</figure>
		</header>
		<IwSupportContact
			:config="config" :error="!!error" :pending="pending" :link="$path('/user/travel-support')" @retry="refresh()"
		/>
		<div class="f-list">
			<article v-for="[section, label, path] in links" :key="section">
				<h2>{{ t(`explore.${section}`) }}</h2>
				<p>{{ t(`explore.${section}Text`) }}</p>
				<NuxtLink :to="$path(path)" class="link">
					{{ t(`explore.${label}`) }} <IwIcon name="right" />
				</NuxtLink>
			</article>
			<section v-if="questions.length" id="faq">
				<h2>{{ t('explore.common') }} {{ t('explore.questions') }}</h2>
				<details v-for="item in questions" :key="item.question">
					<summary>{{ item.question }}</summary>
					<p>{{ item.answer }}</p>
				</details>
			</section>
		</div>
	</div>
</template>

<style scoped>
.f-info .f-lead h1 { font-size: clamp(36px, 3.7vw, 60px); }
.f-info .contact { margin-top: var(--iw-space-5); }
.f-list article, .f-list section { padding: 24px 0; border-bottom: 1px solid var(--iw-border); }
.f-list h2 { font-size: clamp(21px, 1.8vw, 26px); line-height: 1.25; letter-spacing: -.03em; font-weight: 620; margin: 0 0 10px; }
.f-list p { font-size: 16px; color: var(--iw-muted); }
.link + .link { margin-left: 1em; }
#faq { scroll-margin-top: var(--iw-bar); }
summary { cursor: pointer; font-weight: 620; padding-block: 10px; }
details[open] summary { color: var(--iw-brand); }
details + details { border-top: 1px solid var(--iw-border); }
details p { padding-bottom: 14px; }
</style>
