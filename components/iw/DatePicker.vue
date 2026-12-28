<script setup lang="ts">
defineOptions({ name: 'IwDatePicker' })

const props = defineProps<{
	label?: string
	placeholder: string
	min?: string
	max?: string
	required?: boolean
	error?: string
}>()
const value = defineModel<string>({ required: true })
const { t } = useI18n()
const id = useId()
const control = ref<HTMLElement>()
const picker = ref<{ handleClose: () => void }>()
const invalidEntry = defineModel<boolean>('invalidEntry', { default: false })
const message = computed(() => invalidEntry.value ? t('iw.enquiry.dateFormat') : props.error)

// 与本地「今天」使用相同的时区，避免在美洲把下限提前一天。
const earliest = computed(() => props.min ? new Date(`${props.min}T00:00:00`) : undefined)
const latest = computed(() => props.max ? new Date(`${props.max}T23:59:59.999`) : undefined)
function outOfRange(day: Date) {
	return (!!earliest.value && day < earliest.value) || (!!latest.value && day > latest.value)
}

// 在日历解析键盘输入前校验，避免将 9 月 31 日自动换成 10 月 1 日。
function checkEntry(event: Event) {
	if (!(event.target instanceof HTMLInputElement) || (event instanceof KeyboardEvent && event.isComposing))
		return
	const raw = event.target.value
	if (!raw)
		return
	const date = new Date(`${raw}T00:00:00Z`)
	const malformed = Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw
	// 键入超出行程的日期时保留原值，显示范围错误。无效日期不交给日历自动进位。
	if (!malformed && !(props.min && raw < props.min) && !(props.max && raw > props.max))
		return
	event.preventDefault()
	event.stopPropagation()
	picker.value?.handleClose()
	invalidEntry.value = malformed
	value.value = malformed ? '' : raw
}

function selectDate(date: string | null) {
	invalidEntry.value = false
	value.value = date || ''
}

function clearDate() {
	selectDate(null)
	control.value?.querySelector('input')?.focus({ preventScroll: true })
	picker.value?.handleClose()
}

// Element Plus 2.8 只把部分属性传给内部 input。嵌在 el-form-item 时保留它的 id、标签和表单校验。
watchPostEffect(() => {
	const input = control.value?.querySelector('input')
	if (!input)
		return
	input.required = !!props.label && !!props.required
	input.setAttribute('aria-required', String(!!props.required))
	input.setAttribute('aria-invalid', String(!!message.value))
	if (message.value)
		input.setAttribute('aria-describedby', `${id}-error`)
	else
		input.removeAttribute('aria-describedby')
})

// Popper 选择上下方向前先用实际可用空间限高。短屏滚动月份面板，保持输入框可见。
interface CalendarState {
	elements: { reference: Pick<Element, 'getBoundingClientRect'>, popper: HTMLElement }
	rects: { popper: { height: number } }
}
let calendar: HTMLElement | undefined
function sizeCalendar({ state }: { state: CalendarState }) {
	const { reference, popper } = state.elements
	calendar = popper
	const anchor = reference.getBoundingClientRect()
	const viewport = window.visualViewport
	const top = viewport?.offsetTop || 0
	const bottom = top + (viewport?.height || window.innerHeight)
	const above = anchor.top - top
	const below = bottom - anchor.bottom
	const height = Math.max(1, Math.floor(Math.max(above, below)) - 20)
	popper.style.setProperty('--iw-calendar-room', `${height}px`)
	state.rects.popper.height = popper.offsetHeight
}

// 横屏手机可能只能看到月初几排过期日期。打开时保证选中日或首个可选日完整可见。
function revealDay(visible: boolean) {
	const panel = calendar?.querySelector<HTMLElement>('.mi-date-picker')
	if (!visible || !panel)
		return
	const day = panel.querySelector('td.current:not(.disabled)') || panel.querySelector('td.available')
	panel.scrollTop = 0
	if (day)
		panel.scrollTop = Math.max(0, day.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom)
}

// 空值时组件库会默认聚焦 1 号，即使它已禁选。
function focusAvailableDay() {
	requestAnimationFrame(() => {
		if (calendar?.querySelector('.mi-date-table td.disabled:focus'))
			calendar.querySelector<HTMLElement>('.mi-date-table td.available')?.focus()
	})
}
const calendarOptions = {
	modifiers: [
		{ name: 'calendarRoom', enabled: true, phase: 'beforeRead' as const, fn: sizeCalendar },
		{ name: 'preventOverflow', options: { altAxis: true, tether: false } },
	],
}
</script>

<template>
	<div class="iw-date" :class="{ 'iw-field': label, 'iw-date--invalid': message }">
		<label v-if="label" :for="id">{{ label }} <span v-if="required" aria-hidden="true">*</span></label>
		<ClientOnly>
			<div
				ref="control" class="iw-date__control" :class="{ 'iw-date__control--filled': value }"
				@keydown.enter.capture="checkEntry" @change.capture="checkEntry" @keydown.down.capture="focusAvailableDay"
			>
				<el-date-picker
					:id="label ? id : undefined"
					ref="picker"
					:model-value="value"
					type="date"
					value-format="YYYY-MM-DD"
					:placeholder="placeholder"
					:disabled-date="outOfRange"
					:clearable="false"
					:validate-event="false"
					:default-value="earliest"
					popper-class="iw iw-calendar"
					:popper-options="calendarOptions"
					:show-arrow="false"
					@update:model-value="selectDate"
					@visible-change="revealDay"
					@keydown.enter.prevent
				/>
				<button
					v-if="value" type="button" class="iw-date__clear iw-icon"
					:aria-label="t('iw.enquiry.clearDate', { label: label || t('travel.custom.startDate') })" @click="clearDate"
				>
					<IwIcon name="close" />
				</button>
			</div>
			<template #fallback>
				<input
					:id="label ? id : undefined" class="iw-input" type="text" readonly tabindex="-1"
					:aria-label="label || placeholder" :value="value" :placeholder="placeholder"
				>
			</template>
		</ClientOnly>
		<span v-if="message" :id="`${id}-error`" class="iw-error" role="alert">{{ message }}</span>
		<button v-if="invalidEntry && label && !required" type="button" class="iw-link" @click="clearDate">
			{{ $t('iw.enquiry.leaveBlank') }}
		</button>
	</div>
</template>

<style lang="scss">
.iw-date {
	min-width: 0;
	width: 100%;
	align-content: start;

	&__control {
		position: relative;
		min-width: 0;
	}
	&__control--filled .mi-input__wrapper {
		padding-inline-end: var(--iw-target);
	}
	&__clear.iw-icon {
		position: absolute;
		top: 50%;
		inset-inline-end: var(--iw-space-1);
		transform: translateY(-50%);
		color: var(--iw-muted);
	}
	&__clear svg { width: var(--iw-space-4); height: var(--iw-space-4); }
	.iw-error { display: block; line-height: 1.4; }
	&:not(.iw-field) .iw-error { margin-top: var(--iw-space-2); }
	.iw-link { justify-self: start; }

	.mi-date-editor.mi-input {
		--mi-input-icon-color: var(--iw-brand);
		--mi-text-color-placeholder: var(--iw-muted);
		--mi-text-color-regular: var(--iw-ink);
		width: 100%;
		min-height: 48px;
	}

	.mi-input__wrapper {
		min-height: 48px;
		font: var(--iw-regular) var(--iw-body)/1.5 var(--iw-sans);
		background: var(--iw-paper);
		box-shadow: 0 0 0 1px var(--iw-control-border) inset;
		border-radius: var(--iw-r-control);

		&:focus-within {
			outline: 2px solid var(--iw-focus);
			outline-offset: 1px;
		}
	}

	.mi-input__prefix-inner .mi-input__icon {
		font-size: var(--iw-body);
	}

	.mi-input__inner:focus-visible {
		outline: none;
		box-shadow: none;
	}

	&.iw-date--invalid .mi-input__wrapper, &.iw-date--invalid .mi-input__wrapper.is-focus {
		box-shadow: 0 0 0 1px var(--iw-danger) inset;
		outline-color: var(--iw-danger);
	}
}

/* 日历挂到 body，仅为旅行询单弹层应用旅行主题。 */
.iw-calendar.iw {
	--mi-color-primary: var(--iw-brand);
	--mi-text-color-primary: var(--iw-brand);
	--mi-text-color-regular: var(--iw-ink);
	--mi-text-color-placeholder: var(--iw-muted);
	--mi-border-color-light: var(--iw-border);
	--mi-border-color-lighter: var(--iw-border);
	--mi-border-radius-base: var(--iw-r-card);
	border-radius: var(--iw-r-card);
	box-shadow: var(--iw-overlay);
	font-family: var(--iw-sans);
	&[aria-hidden=true] { pointer-events: none; }
	@media (prefers-reduced-motion: reduce) {
		transition: none;
	}

	.mi-date-picker {
		/* 为 Popper 两侧各留 5px 及 1px 边框，320px 屏幕仍能排下七列 44px。 */
		width: min(100vw - 12px, 7 * var(--iw-target) + 2 * var(--iw-space-3));
		max-height: min(var(--iw-calendar-room, 100dvh), 100dvh - var(--iw-space-4));
		overflow: auto;
		overscroll-behavior: contain;
	}
	.mi-picker-panel__content {
		width: min(100%, 7 * var(--iw-target));
		margin: var(--iw-space-1) auto var(--iw-space-2);
	}
	.mi-date-picker__header {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--iw-space-1) 0;
		background: var(--iw-mist);
		border-radius: var(--iw-r-card) var(--iw-r-card) 0 0;
	}
	.mi-date-picker__prev-btn { display: flex; margin-right: auto; }
	.mi-date-picker__next-btn { display: flex; margin-left: auto; }
	.mi-date-picker__header-label, .mi-picker-panel__icon-btn {
		display: inline-grid;
		place-items: center;
		min-width: var(--iw-target);
		min-height: var(--iw-target);
		padding: 0;
		margin: 0;
		border-radius: var(--iw-r-control);
		font: var(--iw-medium) var(--iw-small)/1.4 var(--iw-sans);
	}
	.mi-picker-panel__icon-btn { color: var(--iw-brand); font-size: var(--iw-body); }
	table { font-size: var(--iw-small); }
	.mi-date-table th { color: var(--iw-muted); font-weight: var(--iw-medium); }
	.mi-date-table td { height: var(--iw-target); padding: 0; }
	.mi-date-table td .mi-date-table-cell { height: var(--iw-target); padding: var(--iw-space-1) 0; }
	.mi-date-table td.disabled .mi-date-table-cell {
		background: transparent;
		color: var(--iw-control-border);
	}
	.mi-date-table td.disabled .mi-date-table-cell__text {
		color: var(--iw-control-border);
		opacity: .72;
	}
	.mi-date-table td.today:not(.disabled, .current) .mi-date-table-cell__text {
		box-shadow: inset 0 0 0 1px var(--iw-brand);
	}
	.mi-date-table td .mi-date-table-cell__text {
		width: calc(var(--iw-target) - var(--iw-space-2));
		height: calc(var(--iw-target) - var(--iw-space-2));
		line-height: calc(var(--iw-target) - var(--iw-space-2));
	}
	@media (hover: hover) {
		.mi-date-picker__header-label:hover, .mi-picker-panel__icon-btn:hover {
			background: var(--iw-surface);
			color: var(--iw-hover);
		}
		.mi-date-table td:not(.disabled, .current):hover .mi-date-table-cell__text {
			background: var(--iw-selected);
			color: var(--iw-hover);
		}
	}
	:is(button, [role=button], td):focus-visible {
		outline: 2px solid var(--iw-focus);
		outline-offset: -2px;
		box-shadow: none;
	}
}
</style>
