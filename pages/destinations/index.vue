<script setup lang="ts">
defineOptions({ name: 'TravelDestinations' })
definePageMeta({ layout: 'travel' })

const { data, error, refresh } = await useDestinationDirectory()
const { domain } = useRuntimeConfig().public
const route = useRoute()
useSEO({
	routeKey: 'destinations',
	noIndex: !data.value?.length,
	breadcrumbs: [{ name: 'Home', url: domain }, { name: $t('wink.destinations'), url: domain + route.path }],
})
</script>

<template>
	<div>
		<IwPageIntro :label="$t('iw.tours.label')" :title="$t('wink.destinations')" :lead="$t('wink.placesLead')" />
		<div class="iw-container iw-section">
			<IwNotice v-if="error" kind="error" :message="$t('iw.member.unable')" @retry="refresh()" />
			<IwDestinationCards v-else-if="data?.length" :items="data" directory />
			<IwNotice v-else :message="$t('wink.empty')">
				<IwButton :to="$path('/custom')" arrow>{{ $t('iw.tours.action') }}</IwButton>
			</IwNotice>
		</div>
	</div>
</template>
