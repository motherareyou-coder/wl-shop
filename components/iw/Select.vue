<script setup lang="ts" generic="T extends string | number | undefined">
defineOptions({ name: 'IwSelect', inheritAttrs: false })
const props = defineProps<{
	label: string
	items: ReadonlyArray<{ value: T, label: string, disabled?: boolean }>
}>()
const model = defineModel<T>({ required: true })
const selected = computed(() => props.items.find(item => item.value === model.value))

// 选项值可以是数字或 undefined。按选中项回传接口原值，避免经 DOM 字符串转换。
function choose(event: Event) {
	const item = props.items[(event.target as HTMLSelectElement).selectedIndex]
	if (item)
		model.value = item.value
}
</script>

<template>
	<span class="iw-select">
		<select
			v-bind="$attrs" class="iw-input" :aria-label="label" :title="selected?.label"
			@change="choose"
		>
			<option
				v-for="item in items" :key="item.value ?? ''" :value="item.value ?? ''"
				:selected="item.value === model" :disabled="item.disabled"
			>
				{{ item.label }}
			</option>
		</select>
		<IwIcon name="down" />
	</span>
</template>

<style scoped>
.iw-select {
	display: block;
	position: relative;
	min-width: 0;
}
.iw-select > .iw-input {
	display: block;
	min-width: 0;
	padding-inline-end: var(--iw-space-10);
	appearance: none;
	text-overflow: ellipsis;
	white-space: nowrap;
	cursor: pointer;
}
.iw-select > .ic {
	position: absolute;
	inset-inline-end: var(--iw-space-3);
	top: 50%;
	transform: translateY(-50%);
	width: var(--iw-space-5);
	height: var(--iw-space-5);
	color: var(--iw-brand);
	pointer-events: none;
}
.iw-select > select:disabled + .ic { color: var(--iw-disabled-ink); }
.iw-select > select:open + .ic { transform: translateY(-50%) rotate(180deg); }
@media (hover: hover) {
	.iw-select > .iw-input:enabled:not([aria-invalid=true]):hover { border-color: var(--iw-brand); }
}

/* 使用系统下拉的定位、键盘和读屏行为。支持可定制 select 的浏览器还会应用弹层主题。 */
@supports (appearance: base-select) {
	.iw-select > .iw-input, select::picker(select) { appearance: base-select; }
	.iw-select > .iw-input {
		display: flex;
		align-items: center;
		white-space: normal;
		overflow-wrap: anywhere;
	}
	select::picker-icon { display: none; }
	select::picker(select) {
		margin-block: 6px;
		padding: var(--iw-space-1);
		border: 1px solid var(--iw-border);
		border-radius: var(--iw-r-control);
		background: var(--iw-paper);
		box-shadow: var(--iw-overlay);
		max-block-size: min(calc(7 * var(--iw-target) + 10px), 52dvh);
		max-inline-size: calc(100vw - var(--iw-space-8));
		overscroll-behavior: contain;
		scrollbar-color: var(--iw-control-border) transparent;
		scrollbar-width: thin;
	}
	option {
		display: flex;
		align-items: center;
		gap: var(--iw-space-3);
		min-height: var(--iw-target);
		padding: var(--iw-space-2) var(--iw-space-3);
		border-radius: 6px;
		font: var(--iw-regular) var(--iw-body)/1.4 var(--iw-sans);
		white-space: normal;
		overflow-wrap: anywhere;
		color: var(--iw-ink);
		cursor: pointer;
	}
	option::checkmark { order: 1; margin-inline-start: auto; }
	option:enabled:hover { background: var(--iw-mist); }
	option:checked { color: var(--iw-hover); font-weight: var(--iw-medium); background: var(--iw-selected); }
	option:focus-visible { outline: 2px solid var(--iw-focus); outline-offset: -2px; }
	option:disabled { cursor: not-allowed; color: var(--iw-disabled-ink); }
}
</style>
