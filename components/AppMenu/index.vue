<script setup lang="ts">
import { onKeyStroke, useTimeoutFn } from '@vueuse/core'
import type { Category } from '~/types'
import SubMenu from './SubMenu.vue'

defineOptions({ name: 'AppMenu' })
const props = defineProps({
	data: { type: Array as () => Category[] | null, default: () => [] },
	detailPath: { type: String, default: '/product' },
	categoryPath: { type: String, default: '/product-list' },
	allLabel: { type: String, default: '' },
	/** 二级分类下一条内容都没有时的提示语；不传则右侧面板留空 */
	emptyLabel: { type: String, default: '' },
})
const data = toRef(props, 'data')

const height = ref('0')
const hoverd = ref<Category | null>(null)
const isGuideMenu = computed(() => props.categoryPath === '/articles')
const isHoveringMenu = ref(false)
const isHoveringSubmenu = ref(false)
function closeMenu() {
	hoverd.value = null
	height.value = '0'
}
function hide() {
	if (!isHoveringMenu.value && !isHoveringSubmenu.value)
		closeMenu()
}
function onFocusOut(event: FocusEvent) {
	// WebKit 点击链接时可能先让触发器失焦且不给 relatedTarget，保留面板直到 click。
	if (!event.relatedTarget && (isHoveringMenu.value || isHoveringSubmenu.value))
		return
	if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null))
		closeMenu()
}
const { start, stop } = useTimeoutFn(hide, 100)
const wrapRef = ref<HTMLElement>()
let trigger: HTMLElement | null = null
function enterPanel(event: KeyboardEvent, item: Category) {
	if (!item.childCategory?.length)
		return
	event.preventDefault()
	trigger = event.currentTarget as HTMLElement
	setHoverd(item)
	nextTick(() => wrapRef.value?.querySelector<HTMLElement>('.submenu__wrapper--pc-show .submenu__content a')?.focus())
}
function setHoverd(item: Category) {
	stop()
	if (!item.childCategory?.length)
		return closeMenu()
	hoverd.value = item
	if (isGuideMenu.value || !wrapRef.value)
		return
	const menu = wrapRef.value.querySelector(`.submenu__wrapper[data-menu-id="${item.id}"]`)
	if (!menu)
		return
	// 下拉高度取「左侧二级分类列表」和「右侧内容面板」里较高的那个：
	// 面板内容少时（如攻略还没发布）左侧列表不能被截断，列表短时也不能把面板裁掉
	const left = menu.querySelector<HTMLElement>('.submenu__content')?.offsetHeight || 0
	let panel = 0
	menu.querySelectorAll<HTMLElement>('.submenu__product-group').forEach((group) => {
		panel = Math.max(panel, group.offsetHeight)
	})
	// 26 是面板的上边距，20 × 2 是面板区上下内边距
	height.value = `${Math.max(left + 40, panel + 26 + 40)}px`
}

function onMenuEnter() {
	isHoveringMenu.value = true
	stop()
}

function onMenuLeave() {
	isHoveringMenu.value = false
	start()
}

function onSubmenuEnter() {
	isHoveringSubmenu.value = true
	stop()
}

function onSubmenuLeave() {
	isHoveringSubmenu.value = false
	start()
}

const appStore = useAppStore()
watch(
	() => appStore.isMobile,
	v => v || hide(),
)
const route = useRoute()
watch(() => route.fullPath, closeMenu)
onKeyStroke('Escape', () => {
	if (import.meta.client && wrapRef.value?.contains(document.activeElement))
		trigger?.focus()
	closeMenu()
})

defineExpose({ closeMenu })
</script>

<template>
	<div @focusout="onFocusOut">
		<ul
			class="navigation__group navigation__menu"
			@mouseleave="onMenuLeave"
			@mouseenter="onMenuEnter"
		>
			<li
				v-for="item in data"
				:key="item.id"
				class="navigation__item"
				:class="{
					'navigation__item--hover': !!hoverd && hoverd.id === item.id,
				}"
				@mouseenter="setHoverd(item)"
				@focusin="setHoverd(item)"
			>
				<nuxt-link
					:to="
						$path(item.travelPath || `${props.categoryPath}?categoryId=${item.id}`)
					"
					class="navigation__link navigation__link--border"
					:aria-expanded="item.childCategory?.length ? hoverd?.id === item.id : undefined"
					@keydown.down="enterPanel($event, item)"
				>
					<span>{{ item.name }}</span>
					<IwIcon v-if="isGuideMenu && item.childCategory?.length" name="down" />
				</nuxt-link>
			</li>
			<li v-if="categoryPath === '/articles'" class="navigation__item" @mouseenter="closeMenu" @focusin="closeMenu">
				<NuxtLink class="navigation__link" :to="$path('/companion')">
					{{ $t('iw.hosts.tab') }}
				</NuxtLink>
			</li>
		</ul>
		<div
			ref="wrapRef"
			class="navigation-submenu"
			:class="{ 'navigation-submenu--open': !!hoverd, 'guide-menu': isGuideMenu }"
			:style="isGuideMenu ? undefined : { height }"
			@mouseenter="onSubmenuEnter"
			@mouseleave="onSubmenuLeave"
		>
			<SubMenu
				v-for="item in data"
				:key="item.id"
				:menu-id="item.id"
				:data="item.childCategory"
				:show="!!hoverd && item.id === hoverd.id"
				:detail-path="props.detailPath"
				:category-path="props.categoryPath"
				:all-label="props.allLabel"
				:empty-label="props.emptyLabel"
			/>
		</div>
		<div
			class="navigation-submenu__cover"
			:class="{ 'navigation-submenu__cover--show': hoverd }"
		></div>
	</div>
</template>

<style lang="scss">
@import url( './index.scss');
</style>
