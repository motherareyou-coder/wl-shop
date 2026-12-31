<script setup lang="ts">
import { onClickOutside, onKeyStroke, useTimeoutFn } from '@vueuse/core'

// 头部图标入口的下拉（个人中心、语言）。面板留在导航里、不传送到 body，所以沿用 .iw 主题。
// 面板样式对齐导航下拉。账户图标可在指针点击时直达默认页面。
defineOptions({ name: 'IwHeaderMenu' })

const props = defineProps<{
	/** 触发按钮的可读名称 */
	label: string
	/** IwIcon 的图标名 */
	icon: 'globe' | 'person'
	direct?: boolean
}>()
const emit = defineEmits<{ open: [], activate: [] }>()

type OpenSource = 'hover' | 'click' | 'keyboard'
const source = ref<OpenSource>()
const open = computed(() => !!source.value)
const root = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const panel = ref<HTMLElement>()
const id = useId()
const route = useRoute()

// 从头像斜向移入菜单时，可能短暂穿过相邻的地球按钮。
const { start: scheduleOpen, stop: cancelOpen } = useTimeoutFn(() => show('hover'), 120, { immediate: false })
const { start: scheduleClose, stop: cancelClose } = useTimeoutFn(() => close(), 160, { immediate: false })

function show(next: OpenSource) {
	cancelOpen()
	cancelClose()
	if (!open.value)
		emit('open')
	source.value = next
}
function close(restoreFocus = false) {
	cancelOpen()
	cancelClose()
	source.value = undefined
	if (restoreFocus)
		trigger.value?.focus()
}
function enter(event: PointerEvent) {
	if (event.pointerType !== 'mouse')
		return
	cancelClose()
	if (!open.value)
		scheduleOpen()
}
function leave(event: PointerEvent) {
	if (event.pointerType !== 'mouse')
		return
	cancelOpen()
	if (open.value && source.value !== 'keyboard')
		scheduleClose()
}
function toggle(event: MouseEvent) {
	// 账户图标单击直达，键盘仍可用 Enter、空格或方向键展开快捷菜单。
	if (props.direct && event.detail > 0) {
		close()
		emit('activate')
		return
	}
	if (open.value && source.value !== 'hover')
		close()
	else
		show(event.detail ? 'click' : 'keyboard')
}
function items() {
	return [...(panel.value?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') || [])]
}
function focusItem(event: KeyboardEvent, last = false) {
	event.preventDefault()
	show('keyboard')
	nextTick(() => {
		const list = items()
		const item = last ? list.at(-1) : list[0]
		item?.focus()
	})
}
function onPanelKey(event: KeyboardEvent) {
	if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
		return
	event.preventDefault()
	const list = items()
	const index = list.findIndex(item => item === event.target)
	const step = event.key === 'ArrowDown' ? 1 : -1
	list[(index + step + list.length) % list.length]?.focus()
}
function onFocusOut(event: FocusEvent) {
	if (!open.value)
		return
	// WebKit 点击面板里的链接时可能先让触发器失焦且不给 relatedTarget，保留面板直到 click。
	if (!event.relatedTarget)
		return
	if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null))
		close()
}
function onPanelClick(event: MouseEvent) {
	// 再次选择当前页时路由不会变化，也要收起面板。
	if (event.target instanceof Element && event.target.closest('a[href]'))
		close(true)
}

onClickOutside(root, () => close())
// 悬停打开时焦点可留在页面上，不能只在面板内监听 Escape。
onKeyStroke('Escape', (event) => {
	cancelOpen()
	if (open.value) {
		event.preventDefault()
		close(true)
	}
})
// 站内跳转、切换语言后收起。布局跨页面保留，不收起会一直留在新页面上。
watch(() => route.fullPath, () => close())

defineExpose({ close })
</script>

<template>
	<div
		ref="root"
		class="iw iw-header-menu"
		@pointerenter="enter"
		@pointerleave="leave"
		@focusout="onFocusOut"
	>
		<button
			ref="trigger"
			type="button"
			class="iw-icon iw-header-menu__trigger"
			:aria-label="label"
			:aria-expanded="open"
			:aria-controls="open ? id : undefined"
			@keydown.down="focusItem($event)"
			@keydown.up="focusItem($event, true)"
			@click="toggle"
		>
			<IwIcon :name="icon" />
		</button>
		<div
			v-if="open"
			:id="id"
			ref="panel"
			class="iw-header-menu__panel"
			:class="{ 'iw-header-menu__panel--compact': icon === 'globe' }"
			@focusin="show('keyboard')"
			@click="onPanelClick"
			@keydown="onPanelKey"
		>
			<div class="iw-header-menu__items">
				<slot></slot>
			</div>
		</div>
	</div>
</template>

<style scoped>
.iw-header-menu {
	position: relative;
	display: flex;
	align-items: center;
	height: 100%;
	background: transparent;
}
.iw-header-menu__trigger[aria-expanded='true'] {
	background: var(--iw-selected);
	color: var(--iw-brand);
}
.iw-header-menu__trigger .ic { width: 20px; height: 20px; }

.iw-header-menu__panel {
	position: absolute;
	inset-block-start: calc(50% + var(--iw-target) / 2 + var(--iw-space-2));
	inset-inline-end: 0;
	z-index: 5;
	box-sizing: border-box;
	width: max-content;
	min-width: min(12.5rem, 70vw);
	max-width: calc(100vw - var(--iw-inset) * 2 - var(--iw-target));
	padding: var(--iw-space-2);
	background: var(--iw-paper);
	border: 1px solid var(--iw-border);
	border-radius: var(--iw-r-card);
	box-shadow: var(--iw-elevation);
}
.iw-header-menu__panel--compact { min-width: min(9.5rem, 70vw); }
/* 登录页的地球按钮没有整行导航作悬停区域。 */
.iw-header-menu__panel::before {
	content: '';
	position: absolute;
	inset: auto 0 100%;
	height: calc(var(--iw-space-2) + 1px);
}
.iw-header-menu__items {
	max-height: calc(100vh - var(--iw-bar) - var(--iw-space-8));
	max-height: calc(100dvh - var(--iw-bar) - var(--iw-space-8));
	overflow-y: auto;
	overscroll-behavior: contain;
}
.iw-header-menu__items :deep(.ic) {
	flex: none;
	width: 18px;
	height: 18px;
	color: var(--iw-brand);
}
.iw-header-menu__panel :slotted(a),
.iw-header-menu__panel :slotted(button) {
	display: flex;
	align-items: center;
	gap: var(--iw-space-3);
	box-sizing: border-box;
	width: 100%;
	min-height: var(--iw-target);
	padding: var(--iw-space-2) var(--iw-space-3);
	border: 0;
	border-radius: var(--iw-r-control);
	background: none;
	color: var(--iw-ink);
	font: var(--iw-medium) var(--iw-small)/1.4 var(--iw-sans);
	text-align: start;
	text-decoration: none;
	overflow-wrap: anywhere;
	cursor: pointer;
	transition: background-color var(--iw-fast), color var(--iw-fast);
}
.iw-header-menu__panel--compact :deep(.ic) { margin-inline-start: auto; }
.iw-header-menu__panel :slotted(hr) {
	margin: var(--iw-space-1) var(--iw-space-3);
	border: 0;
	border-top: 1px solid var(--iw-border);
}
.iw-header-menu__panel :slotted([aria-current]) { color: var(--iw-brand); }
.iw-header-menu__panel :slotted(a[aria-current='page']),
.iw-header-menu__panel :slotted(:is(a, button):focus-visible) {
	background: var(--iw-selected);
	color: var(--iw-brand);
}
.iw-header-menu__panel :slotted(:focus-visible) { outline-offset: -3px; }
@media (hover: hover) {
	.iw-header-menu__panel :slotted(:is(a, button):hover) {
		background: var(--iw-selected);
		color: var(--iw-brand);
	}
}
</style>
