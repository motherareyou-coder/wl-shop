// Write the inline SVG component for the site from the generated mark and palette table.
/* eslint-disable */
// Usage: node emit.mjs
import fs from 'node:fs'
import { DEFAULT_VARIANT, DOT, END_POINT, PALETTES, STROKE_PATH, VIEW } from './mark.mjs'

const [x, y, w, h] = VIEW.split(' ')
const names = Object.keys(PALETTES)
const q = s => `'${s}'`
// the palette table as readable source: one line per surface
const palettesSource = Object.entries(PALETTES).map(([key, v]) => {
	const one = s => `{ stops: [${s.stops.map(p => `[${p[0]}, ${q(p[1])}]`).join(', ')}], dot: ${q(s.dot)} }`
	const same = JSON.stringify(v.light) === JSON.stringify(v.dark)
	return `\t// ${v.note ?? key}\n\t${q(key)}: {\n\t\tlight: ${one(v.light)},\n\t\tdark: ${same ? one(v.dark) : one(v.dark)},\n\t},`
}).join('\n')

const component = `<script setup lang="ts">
// 品牌图形「手写的线路 w」：一笔写成的 w，下笔粗、提笔细，略向前倾，终点是一颗圆点。
// 2026-12-15 按用户意见从工整的折线改成这样：用户要"突出自由，或带行走的元素"，觉得原来的 w 太工整。
// 下面的路径和配色表是生成脚本写入的（docs/design/logo/tools/mark.mjs），不要手改。
defineOptions({ name: 'BrandLogo' })

const props = withDefaults(defineProps<{
	variant?: Variant
	/** 放在深色底上时，墨线换成浅色线 */
	onDark?: boolean
	/** 起笔处略淡，像走过的路渐渐淡去，方向指向终点 */
	fade?: boolean
}>(), {
	onDark: false,
	fade: false,
})

interface Palette {
	stops: Array<[number, string]>
	dot: string
}
type Variant = ${names.map(q).join(' | ')}

// 每种配色在浅色底（light）和深色底（dark）上的色标和终点圆点颜色。
// 色系已定为旧标志的橙、粉、紫（用户 2026-12-16："这个 logo 就用这个色系"）
const PALETTES: Record<Variant, { light: Palette, dark: Palette }> = {
${palettesSource}
}

// 全站默认配色
const DEFAULT_VARIANT: Variant = ${q(DEFAULT_VARIANT)}
// 本地预览时可以用环境变量 NUXT_PUBLIC_LOGO_VARIANT 临时指定配色（比如几个端口各开一种来对比），
// 不在名单里或没有配置时用默认值
const configured = useRuntimeConfig().public.logoVariant as Variant
const active = computed<Variant>(() => (configured && configured in PALETTES ? configured : (props.variant || DEFAULT_VARIANT)))
const palette = computed(() => PALETTES[active.value][props.onDark ? 'dark' : 'light'])

// 渐变按实例起唯一的 id，同一页面放多个图形时不会串
const gradientId = \`brand-route-\${useId()}\`
// 起笔淡化的起点颜色（浅色底 / 深色底）
const fadeTo = computed(() => (props.onDark ? '#A8A29E' : '#8F8983'))
const stops = computed(() => palette.value.stops.map(([offset, color], index) => ({
	offset: props.fade && index === 0 ? Math.max(0.3, offset) : offset,
	color,
})))

// 图形的可见范围（和路径同一坐标系）
const BOX = { x: ${x}, y: ${y}, w: ${w}, h: ${h} }
const DOT = { cx: ${END_POINT[0].toFixed(2)}, cy: ${END_POINT[1].toFixed(2)}, r: ${DOT.r} }
// 一笔写出 w 的轮廓（下笔粗、提笔细，首尾收尖）
const ROUTE = '${STROKE_PATH}'
</script>

<template>
	<svg
		class="brand-logo"
		:class="\`brand-logo--\${active}\`"
		:viewBox="\`\${BOX.x} \${BOX.y} \${BOX.w} \${BOX.h}\`"
		aria-hidden="true"
		focusable="false"
	>
		<linearGradient
			:id="gradientId"
			gradientUnits="userSpaceOnUse"
			:x1="BOX.x"
			y1="0"
			:x2="BOX.x + BOX.w"
			y2="0"
		>
			<stop
				v-if="fade"
				offset="0"
				:stop-color="fadeTo"
			/>
			<stop
				v-for="(s, i) in stops"
				:key="i"
				:offset="s.offset"
				:stop-color="s.color"
			/>
		</linearGradient>
		<path
			class="brand-logo__route"
			:d="ROUTE"
			:fill="\`url(#\${gradientId})\`"
		/>
		<circle
			class="brand-logo__dot"
			:cx="DOT.cx"
			:cy="DOT.cy"
			:r="DOT.r"
			:fill="palette.dot"
		/>
	</svg>
</template>

<style lang="scss">
.brand-logo {
	display: block;
	height: 28px;
	width: auto;
}
</style>
`

fs.mkdirSync('out', { recursive: true })
fs.writeFileSync('out/BrandLogo.vue', component)
console.log('wrote out/BrandLogo.vue', component.length, 'chars | route', STROKE_PATH.length, 'chars | variants', names.length, '| default', DEFAULT_VARIANT)
