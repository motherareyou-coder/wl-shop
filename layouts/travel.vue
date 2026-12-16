<script setup lang="ts">
defineOptions({
	name: 'TravelLayout',
})
</script>

<template>
	<div class="app-container travel-layout">
		<noscript>
			JavaScript is turned off in this browser. Please enable JavaScript or switch to a supported browser.
		</noscript>
		<!-- 旅游站导航：复用 AppHeader（与 /user 等商城页同构），仅数据源与快捷入口不同 -->
		<AppHeader mode="travel" />
		<UserBreadcrumb />
		<main class="app-container__main">
			<slot></slot>
		</main>
		<AppFooter />
		<AppChat />
	</div>
</template>

<style scoped lang="scss">
.app-container {
	display: flex;
	flex-flow: column nowrap;
	min-height: 100vh;
}

.app-container__main {
	display: flex;
	flex: 1 1 auto;
	flex-flow: column nowrap;
	width: 100%;
}
</style>
