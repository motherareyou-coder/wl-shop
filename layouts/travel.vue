<script setup lang="ts">
import IwTravelFooter from '~/components/iw/TravelFooter.vue'

defineOptions({
	name: 'TravelLayout',
})

const content = useWinkContent()
</script>

<template>
	<div class="app-container travel-layout iw">
		<a class="skip-main iw-action" href="#travel-main">{{ $t('iw.skip') }}</a>
		<noscript>
			JavaScript is turned off in this browser. Please enable JavaScript or switch to a supported browser.
		</noscript>
		<!-- 旅游站导航：复用 AppHeader（与 /user 等商城页同构），仅数据源与快捷入口不同 -->
		<AppHeader mode="travel" />
		<UserBreadcrumb v-if="$route.meta.showBread" />
		<main id="travel-main" tabindex="-1" class="app-container__main">
			<p v-if="content['iw.reviewNotice']" class="travel-layout__notice">
				{{ content['iw.reviewNotice'] }}
			</p>
			<slot></slot>
		</main>
		<IwTravelFooter />
		<AppChat />
	</div>
</template>

<style lang="scss">
@import url('~/assets/css/iswink/travel.scss');
</style>

<style scoped lang="scss">
.skip-main {
	position: fixed;
	top: 8px;
	left: 8px;
	z-index: 3000;
	transform: translateY(-150%);
	&:focus { transform: none; }
}

.app-container {
	display: flex;
	flex-flow: column nowrap;
	min-height: 100vh;
}

.travel-layout__notice {
	padding: var(--iw-space-2) var(--iw-space-4);
	text-align: center;
	font-size: var(--iw-small);
	color: var(--iw-brand);
	background: var(--iw-mist);
}

.app-container__main {
	display: flex;
	flex: 1 1 auto;
	flex-flow: column nowrap;
	width: 100%;
}
</style>

<style lang="scss" src="~/assets/css/iswink/itinerary.scss"></style>
