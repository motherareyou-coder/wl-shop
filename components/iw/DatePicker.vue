<script setup lang="ts">
defineOptions({ name: 'IwDatePicker' })

const props = defineProps<{
	label?: string
	placeholder: string
	min?: string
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
function beforeMinimum(day: Date) {
	return !!earliest.value && day < earliest.value
}

// 在日历解析键盘输入前校验，避免将 9 月 31 日自动换成 10 月 1 日。
function checkEntry(event: Event) {
	if (!(event.target instanceof HTMLInputElement))
		return
	const raw = event.target.value
	if (!raw)
		return
	const date = new Date(`${raw}T00:00:00Z`)
	if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw) {
		event.preventDefault()
		event.stopPropagation()
		picker.value?.handleClose()
		value.value = ''
		invalidEntry.value = true
		return
	}
	invalidEntry.value = false
	// 日历禁选早于下限的日期。键入时保留原值，让表单提示日期顺序错误。
	if (props.min && raw < props.min)
		value.value = raw
}

function selectDate(date: string | null) {
	invalidEntry.value = false
	value.value = date || ''
}

// Element Plus 2.8 只把部分属性传给内部 input。独立字段的错误和必填状态需关联到可聚焦的输入框。
// 嵌在 el-form-item 时使用它生成的 id、标签和校验。
watchPostEffect(() => {
	const input = control.value?.querySelector('input')
	if (!input || !props.label)
		return
	input.required = !!props.required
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
function sizeCalendar({ state }: { state: CalendarState }) {
	const { reference, popper } = state.elements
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
			<div ref="control" class="iw-date__control" @keydown.enter.capture="checkEntry" @change.capture="checkEntry">
				<el-date-picker
					:id="label ? id : undefined"
					ref="picker"
					:model-value="value"
					type="date"
					value-format="YYYY-MM-DD"
					:placeholder="placeholder"
					:disabled-date="beforeMinimum"
					:default-value="earliest"
					popper-class="iw iw-calendar"
					:popper-options="calendarOptions"
					:show-arrow="false"
					@update:model-value="selectDate"
					@keydown.enter.prevent
				/>
			</div>
			<template #fallback>
				<input
					:id="label ? id : undefined" class="iw-input" type="text" readonly tabindex="-1"
					:aria-label="label || placeholder" :value="value" :placeholder="placeholder"
				>
			</template>
		</ClientOnly>
		<span v-if="message" :id="`${id}-error`" class="iw-error" role="alert">{{ message }}</span>
		<button v-if="invalidEntry && label && !required" type="button" class="iw-link" @click="selectDate(null)">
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
		min-width: 0;
	}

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
		background: var(--iw-surface);
		box-shadow: 0 0 0 1px var(--iw-control-border) inset;
		border-radius: var(--iw-r-control);

		&:focus-within {
			outline: 2px solid var(--iw-focus);
			outline-offset: 1px;
		}
	}

	.mi-input__inner:focus-visible {
		outline: none;
		box-shadow: none;
	}

	&--invalid .mi-input__wrapper {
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
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--iw-space-1) 0 0;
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
		font: var(--iw-medium) var(--iw-small)/1.4 var(--iw-sans);
	}
	table { font-size: var(--iw-small); }
	.mi-date-table td { height: var(--iw-target); padding: 0; }
	.mi-date-table td .mi-date-table-cell { height: var(--iw-target); padding: var(--iw-space-1) 0; }
	.mi-date-table td.disabled .mi-date-table-cell {
		background: transparent;
		color: var(--iw-control-border);
	}
	.mi-date-table td.disabled .mi-date-table-cell__text {
		text-decoration: line-through;
	}
	.mi-date-table td .mi-date-table-cell__text {
		width: calc(var(--iw-target) - var(--iw-space-2));
		height: calc(var(--iw-target) - var(--iw-space-2));
		line-height: calc(var(--iw-target) - var(--iw-space-2));
	}
	:is(button, [role=button], td):focus-visible {
		outline: 2px solid var(--iw-focus);
		outline-offset: -2px;
		box-shadow: none;
	}
}
</style>
