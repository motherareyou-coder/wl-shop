<script setup lang="ts">
defineOptions({ name: 'LanguageSelect' })

const { locale, locales, setLocale } = useI18n()
const options = computed(() => locales.value.map(item =>
	typeof item === 'string' ? { code: item, name: item } : item,
))

function changeLanguage(event: Event) {
	if (event.target instanceof HTMLSelectElement)
		return setLocale(event.target.value)
}
</script>

<template>
	<select
		v-if="options.length > 1" class="language-select"
		:aria-label="$t('Language')" @change="changeLanguage"
	>
		<option v-for="item in options" :key="item.code" :value="item.code" :lang="item.code" :selected="item.code === locale">
			{{ item.name || item.code }}
		</option>
	</select>
</template>

<style scoped>
.language-select {
	min-height: var(--iw-target, 44px);
	min-width: var(--iw-target, 44px);
	color: inherit;
	background: transparent;
	border: 0;
	font: inherit;
	font-size: var(--iw-small, .875rem);
	cursor: pointer;
}
</style>
