<script setup>
defineOptions({
	name: 'Login',
})
</script>

<template>
	<div class="login-page">
		<noscript>
			JavaScript is turned off in this browser. Please enable JavaScript
			or switch to a supported browser.
		</noscript>
		<slot></slot>
	</div>
</template>

<style lang="scss" scoped>
.login-page {
	display: flex;
}
</style>
