# iswink 前台视觉规范 v1.0

[首页与设备预览](./index.html)　[交互规范](./system.html)　[电脑、平板、手机](./responsive.jpg)　[页面细节](./sections.jpg)　[规范速览](./guide.jpg)

本版是 iswink 英文前台后续页面的设计基准。沿用 02A 的开阔景观和低饱和青绿，加入 02B 的暖白底色、少量斜体和新的 W 字标。现有正式页面按后续需求逐页接入。历史对比稿保留供追溯。

## 1. 新页面从这里开始

1. 在新页面或共用布局引入 [tokens.css](../../../assets/css/iswink/tokens.css)，再引入 [components.css](../../../assets/css/iswink/components.css)。页面根容器使用 `.iw`。对传送至 body 的弹层，也要在其外层提供 `.iw` 环境。
2. 使用 `.iw-container` 限定正文宽度。栅格使用 `.site-grid.iw-grid`，列数沿用项目的 `--grid-columns`。不要在同一个容器上叠加旧版横向内距。内容卡片列表用 `.iw-grid-cards`。
3. 按角色选择字号、颜色、间距和状态类。多个页面共用的新状态加入公共 CSS 和[规范页](./system.html)，再用于业务页面。保留页面自己的内容和数据逻辑。
4. 正式 Nuxt 页面继续按项目的 [响应式](../../RESPONSIVE.md)、[国际化](../../I18N_GUIDELINES.md)、[可访问性](../../A11Y_GUIDELINES.md) 和 [SEO](../../SEO_GEO_GUIDELINES.md) 规范处理。首屏、标题和正文采用单一 SSR 结构，CSS 切换布局。真实站内链接使用本地化路由。

```vue
<script setup lang="ts">
import '~/assets/css/iswink/tokens.css'
import '~/assets/css/iswink/components.css'

defineProps<{ title: string, intro: string, actionLabel: string }>()
const emit = defineEmits<{ plan: [] }>()
</script>

<template>
	<main class="iw">
		<section class="iw-container iw-section">
			<h1 class="iw-display">{{ title }}</h1>
			<p class="iw-lead">{{ intro }}</p>
			<button type="button" class="iw-action" @click="emit('plan')">
				{{ actionLabel }}
			</button>
		</section>
	</main>
</template>
```

标题、介绍、操作名由上级传入已翻译的文案。站点布局已引入样式时，页面无需二次导入。样例中的 `plan` 由真实页面响应。

## 2. 标志和品牌色

使用独立 SVG 路径绘制的 W 和 iswink 英文字标，图形为山谷与晨日。图形和字标按文件内的比例锁定，不依赖设备字体。

| 使用位置 | 浅色背景 | 深色背景 | 显示规则 |
| --- | --- | --- | --- |
| 顶部导航、页脚 | [iswink.svg](../../../assets/brand/iswink/iswink.svg) | [iswink-inverse.svg](../../../assets/brand/iswink/iswink-inverse.svg) | 宽高比 164∶40，宽度至少 104 px，四周至少留出半个标志高度 |
| 头像、收藏图标 | [mark.svg](../../../assets/brand/iswink/mark.svg) | [mark-inverse.svg](../../../assets/brand/iswink/mark-inverse.svg) | 宽高比 48∶40，常规显示至少 24 px，在方形画布内居中 |

品牌绿 `--iw-brand` 用于主按钮、链接和选中态。墨青 `--iw-ink` 用于正文，辅助文案使用 `--iw-muted`。长页只用暖白 `--iw-paper`、雾色 `--iw-mist`、浅砂 `--iw-sand` 划分章节。白色 `--iw-surface` 承载表单。晨金 `--iw-honey` 留给标志。白色文字搭配品牌绿或松绿深底。焦点和错误保留独立色值，并配合位置、边线和文字提示。

## 3. 字体、间距与图像

| 角色 | 类名 | 规则 |
| --- | --- | --- |
| 首屏标题 | `.iw-display` | Manrope 575，英文短语由 `em` 切换为 Newsreader Italic 400。每页一处 |
| 章节标题 | `.iw-heading` | Manrope 620，通常为 h2 |
| 卡片标题 | `.iw-title` | Manrope 620，允许自然换行 |
| 引导文案 | `.iw-lead` | 16–20 px。正文基准 16 px / 1.65 |
| 辅助信息 | `--iw-small`、`.iw-label` | 14 px 用于说明，12 px 标注短类别。长文与重要操作不缩成角标 |

字号使用 rem，按浏览器默认 16 px 换算。采用项目内 Manrope 和 Newsreader 的固定字重实例，保留 [Manrope](../../../assets/fonts/iswink/manrope-LICENSE.txt) 与 [Newsreader](../../../assets/fonts/iswink/newsreader-LICENSE.txt) 许可。组件内距从 `--iw-space-1` 到 `--iw-space-12` 取值，4 px 为基准。章节使用 `--iw-section`，面板使用 `--iw-padding`。控件、卡片、封面、主按钮分别使用 `--iw-r-control`、`--iw-r-card`、`--iw-r-cover`、`--iw-r-pill`。

风景横幅使用自然光，桌面左侧留白约四成，主体放在右侧。手机文案在上，照片下移，人物与竹筏应避开底部切换栏。路线卡横图 3∶2，通常使用方形人物照，平板可稍微裁去上下留白。正式组件使用带替代文字、尺寸与响应式图源的 NuxtImg 或 picture。首张横幅优先加载，其余按可视位置加载。

## 4. 布局与交互

| CSS 宽度 | 栅格 | 导航 | 路线、团队 | 表单 | 内容上限 |
| --- | --- | --- | --- | --- | --- |
| ≤720 | 6 栏，间隔 16 | 折叠 | 单列或有翻页控制的横滑 | 上下排列，字段单列 | 流式 |
| 721–1024 | 12 栏，间隔 20 | 折叠 | 2 列 | 说明与表单并排，字段单列 | 流式 |
| 1025–1440 | 12 栏，间隔 24 | 展开 | 4 列 | 双栏 | 1280 px |
| 1441–1920 | 12 栏，间隔 24 | 展开 | 4 列 | 双栏 | 1440 px |
| ≥1921 | 12 栏，间隔 32 | 展开 | 4 列 | 双栏 | 1560 px |

- 一个决策区保留一个主操作 `.iw-action`。备选操作用 `.iw-action--outline` 或 `.iw-link`。切换用 `.iw-tab`，多项选择用 `.iw-choice`，绑定 `aria-pressed`。图标按钮用 `.iw-icon` 并提供可读名称。
- 卡片组合使用 `.iw-card`、`.iw-photo`、`.iw-title`、`.iw-badge`。进入详情页用链接，打开对话框用按钮。整卡可点击时内部不再嵌套可点击控件。
- 表单使用 `.iw-panel`、`.iw-field`、`.iw-input`、`.iw-error`。标签常驻，错误用 `aria-invalid` 与 `aria-describedby` 关联。提交中禁用重复触发并注明 `aria-busy`，失败保留已填内容。
- 目标尺寸至少 44 × 44 px。键盘焦点可见，弹层支持 Escape。横滑须有替代按钮。常规反馈 160 ms，图片切换 360 ms。减少动态效果时取消过渡，首屏轮播默认手动。
- 目的地、路线页优先展示地点、天数、每日安排、真实价格条件和定制入口。陪同页说明城市、语言、服务边界与时段。一站式服务页交代规划和当地服务的衔接。攻略正文建议一栏、约 65 个拉丁字符宽。商城与订单复用相同按钮、卡片和表单状态。

## 5. 验收与交付

检查 320、390、720、721、834、1024、1025、1194、1440、1920 和宽屏。重点确认平板横竖切换、手机横滑首末项、键盘操作、窄屏英文换行、错误信息以及未填写、加载、成功、失败等状态。设计预览可用顶部菜单定位到具体组件并切换设备。

- [首页样稿](./home.html) 和 [规范样稿](./system.html) 使用相同的公共 CSS。设计数据与部分交互复用 [02A 预览](../homepage-concepts/refine/JADE.md)。这些 HTML 为本地样稿，禁止索引，不会发送表单。正式页面只复用视觉资产，按项目方式接入业务组件。
- 上一轮的漓江、茶馆、团队图片为概念素材。人名、服务、行程仅作演示。上线前需替换为已核实内容。图片与署名见 [02A](../homepage-concepts/refine/JADE.md) 和 [共用素材记录](../homepage-concepts/refine/README.md)。
- 双击 [index.html](./index.html) 即可查看。需要独立离线文件时，在仓库根目录执行 `node docs/design/iswink/pack.mjs <新的输出文件路径.html>`，不依赖外部包。打包命令保留已有文件。
