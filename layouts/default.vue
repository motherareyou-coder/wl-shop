<script setup lang="ts">
defineOptions({
	name: 'Layout',
})
</script>

<template>
	<div class="app-container">
		<noscript>
			JavaScript is turned off in this browser. Please enable JavaScript or switch to a supported browser.
		</noscript>
		<AppHeader />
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
