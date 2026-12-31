<script setup lang="ts">
defineOptions({ name: 'IwDestinationInput' })

const props = defineProps<{
	places: { id: number, name: string }[]
	label?: string
	placeholder: string
	required?: boolean
	wide?: boolean
	error?: string
	inputId?: string
}>()
const value = defineModel<string>({ required: true })
const generatedId = useId()
const id = props.inputId || generatedId
const input = ref<HTMLInputElement>()
const menu = ref<HTMLElement>()
const open = ref(false)
const above = ref(false)
const active = ref(-1)
const selected = computed(() => findDestinationId(props.places, value.value))
const matches = computed(() => {
	const query = value.value.trim().toLowerCase()
	return props.places.filter(place => place.name && (!query || selected.value || place.name.toLowerCase().includes(query)))
})
const visible = computed(() => open.value && matches.value.length > 0)

function show() {
	active.value = -1
	const box = input.value?.getBoundingClientRect()
	if (box)
		above.value = box.bottom + 240 > (window.visualViewport?.height || window.innerHeight) && box.top > 310
	open.value = true
}
function close() {
	open.value = false
	active.value = -1
}
// 输入完整城市名后收起候选，避免遮住下一个字段。点击或方向键仍可重新选择。
function suggest() {
	if (input.value && findDestinationId(props.places, input.value.value))
		close()
	else
		show()
}
function choose(name: string) {
	value.value = name
	close()
}
function onKey(event: KeyboardEvent) {
	if (event.isComposing)
		return
	if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
		if (!open.value)
			show()
		if (!visible.value)
			return
		event.preventDefault()
		const count = matches.value.length
		active.value = event.key === 'ArrowDown' ? (active.value + 1) % count : active.value <= 0 ? count - 1 : active.value - 1
		menu.value?.children[active.value]?.scrollIntoView({ block: 'nearest' })
	}
	else if (visible.value && event.key === 'Enter' && active.value >= 0) {
		event.preventDefault()
		choose(matches.value[active.value].name)
	}
	else if (visible.value && event.key === 'Escape') {
		event.preventDefault()
		event.stopPropagation()
		close()
	}
}
</script>

<template>
	<div class="iw-field destination-input" :class="{ wide }">
		<label v-if="label" :for="id">{{ label }} <span v-if="required" aria-hidden="true">*</span></label>
		<div class="control">
			<IwIcon name="pin" />
			<input
				:id="id" ref="input" v-model="value" name="destination" type="text" class="iw-input"
				role="combobox" autocomplete="off" aria-autocomplete="list" :aria-expanded="visible"
				:aria-controls="visible ? `${id}-list` : undefined"
				:aria-activedescendant="visible && active >= 0 ? `${id}-item-${active}` : undefined"
				:aria-invalid="!!error" :aria-describedby="error ? `${id}-error` : undefined"
				:placeholder="placeholder" :required="required" maxlength="255"
				@input="suggest" @click="show" @keydown="onKey" @blur="close"
			>
			<ul v-if="visible" :id="`${id}-list`" ref="menu" role="listbox" :class="{ above }" @mousedown.prevent>
				<li
					v-for="(place, i) in matches" :id="`${id}-item-${i}`" :key="place.id" role="option"
					:aria-selected="selected === place.id" :class="{ active: i === active }" @click="choose(place.name)"
				>
					{{ place.name }} <IwIcon v-if="selected === place.id" name="check" />
				</li>
			</ul>
		</div>
		<span v-if="error" :id="`${id}-error`" role="alert" class="iw-error">{{ error }}</span>
	</div>
</template>

<style scoped>
.destination-input { min-width: 0; align-content: start; }
.wide { grid-column: 1/-1; }
.control { position: relative; min-width: 0; }
.control > .ic { position: absolute; inset-inline-start: 12px; top: 50%; transform: translateY(-50%); color: var(--iw-brand); pointer-events: none; }
.control .iw-input { padding-inline-start: 38px; }
ul {
	position: absolute; inset-inline: 0; top: calc(100% + 6px); z-index: 12;
	max-height: min(236px, 36dvh); overflow: auto; overscroll-behavior: contain;
	margin: 0; list-style: none; padding: 5px; background: var(--iw-surface);
	border: 1px solid var(--iw-border); border-radius: var(--iw-r-control); box-shadow: 0 10px 28px #103c351a;
}
ul.above { top: auto; bottom: calc(100% + 6px); }
li {
	display: flex; justify-content: space-between; align-items: center; gap: 4px;
	min-height: var(--iw-target); padding: 8px 10px; border-radius: 6px; cursor: pointer;
	font: var(--iw-medium) var(--iw-small)/1.4 var(--iw-sans); color: var(--iw-ink); overflow-wrap: anywhere;
}
li:hover, li.active { background: var(--iw-mist); }
li[aria-selected=true] { color: var(--iw-hover); background: var(--iw-selected); }
</style>
