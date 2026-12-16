<script setup lang="ts">
// 品牌标识。站上所有用到 logo 的地方都放这一个组件，不要在别处另画一份。
// 以后调整 logo 只动这个目录，其它地方不用跟着改：
//   - 颜色、默认用哪套颜色、默认用哪种图形：brand-mark.json
//   - 图形的形状（折线经过的点、线宽；或手写版的关键点）：shape.mjs
//   - 显示多大：本文件最下面的样式
// 浏览器标签页图标、手机桌面图标、分享图、给搜索引擎看的 logo 都由 scripts/build-brand-assets.mjs
// 按这里的同一份数据生成，每次构建自动重做。
//
// 沿革：2026-12-14 换掉模板自带的标志；12-15 用户否掉整词字标（"iswink 全部展示很突兀"），
// 改成「线路 w」；同日按"w 的形态太工整，应该突出自由或者带行走的元素"改出手写的 w；
// 12-16 用户指明要回到「线路 w」那个图形，配"墨线渐变到金 + 亮金圆点"。两种图形都留在 shape.mjs 里。
import brand from './brand-mark.json'
import { SHAPES } from './shape.mjs'

defineOptions({ name: 'BrandLogo' })

const props = withDefaults(defineProps<{
	/** 用哪套配色（brand-mark.json 里 palettes 的名字），不传就是默认配色 */
	variant?: string
	/** 放在深色底上时用配色表里的 dark 一组（比如墨线换成浅色线）；配色表没分开写时两组相同 */
	onDark?: boolean
	/** nav：导航栏的尺寸，宽屏会自动放大一点；lg：固定的大一号（登录页用） */
	size?: 'nav' | 'lg'
}>(), { onDark: false, size: 'nav' })

/** 一组颜色：线上渐变的几个色标，加终点圆点的颜色。 */
interface Colours {
	stops: Array<{ offset: number, color: string }>
	dot: string
}
/** 一套配色：深浅底颜色相同就只写 stops 和 dot；不同的话分 light、dark 两份写。 */
interface Palette extends Colours {
	note: string
	light?: Colours
	dark?: Colours
}
const palettes = brand.palettes as Record<string, Palette>
const isPalette = (name: unknown): name is string => typeof name === 'string' && name in palettes
const isShape = (name: unknown): name is string => typeof name === 'string' && name in SHAPES
const coloursOf = (palette: Palette, onDark: boolean): Colours => ((onDark ? palette.dark : palette.light) ?? palette)

// 本地对比时可以用环境变量临时指定（启动同一份构建，不同端口各开一种）：
//   NUXT_PUBLIC_LOGO_VARIANT=<配色名>   NUXT_PUBLIC_LOGO_SHAPE=<图形名>
// 没配置、或名字不在表里，就用传进来的 variant，再没有就是 brand-mark.json 里的默认值
const runtime = useRuntimeConfig().public
const active = computed(() => (isPalette(runtime.logoVariant) ? runtime.logoVariant : (isPalette(props.variant) ? props.variant : brand.defaultVariant)))
const shapeName = computed(() => (isShape(runtime.logoShape) ? runtime.logoShape : brand.defaultShape))
const palette = computed(() => coloursOf(palettes[active.value], props.onDark))
const shape = computed(() => SHAPES[shapeName.value])

// 渐变按实例起唯一的 id，同一页面放多个图形时不会串
const gradientId = `brand-route-${useId()}`
const viewBox = computed(() => {
	const box = shape.value.viewBox
	return `${box.x} ${box.y} ${box.w} ${box.h}`
})
</script>

<template>
	<svg
		class="brand-logo"
		:class="[`brand-logo--${active}`, `brand-logo--shape-${shapeName}`, { 'brand-logo--lg': size === 'lg' }]"
		:viewBox="viewBox"
		aria-hidden="true"
		focusable="false"
	>
		<linearGradient
			:id="gradientId"
			:gradientUnits="shape.gradient.units"
			:x1="shape.gradient.x1"
			:y1="shape.gradient.y1"
			:x2="shape.gradient.x2"
			:y2="shape.gradient.y2"
		>
			<stop
				v-for="stop in palette.stops"
				:key="stop.offset"
				:offset="stop.offset"
				:stop-color="stop.color"
			/>
		</linearGradient>
		<!-- 折线：一条描边的线，圆头、转角是圆的 -->
		<path
			v-if="shape.stroke"
			class="brand-logo__route"
			:d="shape.stroke.d"
			fill="none"
			:stroke="`url(#${gradientId})`"
			:stroke-width="shape.stroke.width"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<!-- 手写的笔画：一条有粗细的轮廓，整块填色 -->
		<path
			v-else
			class="brand-logo__route"
			:d="shape.fill"
			:fill="`url(#${gradientId})`"
		/>
		<circle
			class="brand-logo__dot"
			:cx="shape.dot.cx"
			:cy="shape.dot.cy"
			:r="shape.dot.r"
			:fill="palette.dot"
		/>
	</svg>
</template>

<style lang="scss" scoped>
// 图形显示多大只在这里定，用到它的页面不要再另外改它的高度。
// 线路 w：导航栏 23.1px，屏幕宽 1441px 起 26.4px；lg（登录页）固定 40px。
// （2026-12-16 用户说"导航栏里的太大，缩小 10~15% 看看效果"，看过对比图后定在缩小 17.5%，即 28 / 32 × 0.825。）
// 手写的 w 笔画轻，按同样的高度会比几何图形看着小一点，所以各给大一号（同比例：36 / 40 × 0.825）。
.brand-logo {
	display: block;
	height: 23.1px;
	width: auto;
}

.brand-logo--shape-handwritten {
	height: 29.7px;
}

.brand-logo--lg {
	height: 40px;
}

@media screen and (min-width: 1441px) {
	.brand-logo:not(.brand-logo--lg) {
		height: 26.4px;
	}

	.brand-logo--shape-handwritten:not(.brand-logo--lg) {
		height: 33px;
	}
}
</style>
