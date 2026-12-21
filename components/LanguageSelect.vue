<script setup lang="ts">
defineOptions({ name: 'LanguageSelect' })
const emit = defineEmits<{ open: [] }>()

// 入口始终显示（地球图标）。菜单列出 Nuxt i18n 启用的语言，当前语言标记为选中；
// 现在只启用了英文，放开第二种语言后不用改这里。
const { locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const options = computed(() => locales.value.map(item =>
	typeof item === 'string' ? { code: item, name: item } : item,
))
const menu = ref<{ close: (restoreFocus?: boolean) => void }>()
function close(restoreFocus = false) {
	menu.value?.close(restoreFocus)
}

defineExpose({ close })
</script>

<template>
	<IwHeaderMenu ref="menu" :label="$t('iw.language')" icon="globe" @open="emit('open')">
		<template v-for="item in options" :key="item.code">
			<button v-if="item.code === locale" type="button" aria-current="true" :lang="item.code" @click="close(true)">
				{{ item.name || item.code }}
				<IwIcon name="check" />
			</button>
			<NuxtLink v-else :to="switchLocalePath(item.code)" :lang="item.code">
				{{ item.name || item.code }}
			</NuxtLink>
		</template>
	</IwHeaderMenu>
</template>
