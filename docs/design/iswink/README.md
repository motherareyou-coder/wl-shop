# iswink 前台视觉规范 v1.0

[首页与设备预览](./index.html) · [交互规范](./system.html) · [电脑、平板、手机](./responsive.jpg) · [页面细节](./sections.jpg) · [规范速览](./guide.jpg) · [六个旅行页面](./travel-reference.jpg) · [旅行页验收](./TRAVEL-QA.md)

[账户与订单首屏](./account-reference.jpg) · [账户页样板与验收](./ACCOUNT-QA.md)

[首页商城入口](./shop-entry.jpg) · [商城与会员首屏](./shop-reference.jpg) · [商城、结算与售后样板及验收](./SHOP-QA.md)

[路线与攻略、促销首屏](./launch-reference.jpg) · [全站验收、搜索检查与部署清单](./LAUNCH-QA.md)

[本轮导航和控件样板](#controls) · [跨模型项目记忆](../../release/BRIEF.md) · [当前分工和实测记录](../../release/README.md)

本版是 iswink 英文前台后续页面的设计基准。沿用 02A 的开阔景观和低饱和青绿，加入 02B 的暖白底色、少量斜体和新的 W 字标。旅行布局已接入主题。[Vue 组件、正式样板与截图验收](./IMPLEMENTATION.md) 用于团队协作。历史对比稿保留供追溯。

## 1. 新页面从这里开始

1. Nuxt 已按顺序引入 [tokens.css](../../../assets/css/iswink/tokens.css) 和 [components.css](../../../assets/css/iswink/components.css)。旅行页直接使用 `layout: 'travel'`。在其他布局中逐页启用 `.iw`。弹层移到 body 时，其外层也需要 `.iw`。
2. 使用 `.iw-container` 限定正文宽度。栅格使用 `.site-grid.iw-grid`，列数沿用项目的 `--grid-columns`。不要在同一个容器上叠加旧版横向内距。内容卡片列表用 `.iw-grid-cards`。
3. 按角色选择字号、颜色、间距和状态类。多个页面共用的新状态加入公共 CSS 和[规范页](./system.html)，再用于业务页面。保留页面自己的内容和数据逻辑。
4. 正式 Nuxt 页面继续按项目的 [响应式](../../RESPONSIVE.md)、[国际化](../../I18N_GUIDELINES.md)、[可访问性](../../A11Y_GUIDELINES.md) 和 [SEO](../../SEO_GEO_GUIDELINES.md) 规范处理。首屏、标题和正文采用单一 SSR 结构，CSS 切换布局。真实站内链接使用本地化路由。

```vue
<script setup lang="ts">
definePageMeta({ layout: 'travel' })
</script>

<template>
	<IwPageIntro :label="$t('iw.tours.label')" :title="$t('iw.plan')" :lead="$t('iw.planIntro')">
		<IwButton :to="$path('/custom')" arrow>
			{{ $t('iw.tours.action') }}
		</IwButton>
	</IwPageIntro>
</template>
```

旅行布局已包含 main 元素。按页面实际内容选择唯一的主标题、描述、操作名和本地化路由。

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
| 章节标题 | `.iw-heading` | Manrope 620，通常为 h2。可用 `.iw-heading__accent` 给关键词加品牌绿，字重和字号不变 |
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
- [首页商城](../../../pages/index/components/tour/AppTourShopEntry.vue)放在攻略与常见问题之间。浅砂底、方形商品图、可选产地和原商城价格。桌面四列，平板竖屏两列，手机用 IwRail。Shop 与 Explore the shop 进入商品列表，整卡直达原商品详情。仅在开启入口后收紧中等宽度桌面导航的间距。
- 表单使用 `.iw-panel`、`.iw-field`、`.iw-input`、`.iw-error`。标签常驻，错误用 `aria-invalid` 与 `aria-describedby` 关联。提交中禁用重复触发并注明 `aria-busy`，失败保留已填内容。
- 目标尺寸至少 44 × 44 px。键盘焦点可见，弹层支持 Escape。横滑须有替代按钮。常规反馈 160 ms，图片切换 360 ms。减少动态效果时取消过渡，首屏轮播默认手动。
- 目的地、路线页优先展示地点、天数、每日安排、真实价格条件和定制入口。陪同页说明城市、语言、服务边界与时段。一站式服务页交代规划和当地服务的衔接。攻略正文建议一栏、约 65 个拉丁字符宽。详情页首行放 IwBreadcrumb，手机显示首页和列表入口。人员使用接口头像，缺图时展示姓名缩写与可匹配的常驻城市风景。商城与订单复用相同按钮、卡片和表单状态。

<a id="controls"></a>
### 导航、分类与日期控件

改页头前先读[页头菜单规范](./HEADER.md)，对照[游客、已登录、桌面语言和手机语言四张实测图](./system.html#header-menus)。尺寸、菜单互斥、断点与验收步骤集中在该规范中。

| 场景 | 公共规则 | 正式样板 |
| --- | --- | --- |
| 旅行导航 | 下拉沿用暖白背景。只给选中项使用浅青绿。超过 7 个子项分两栏，预览最多 3 条，所有分类保持可达。短视口允许面板内滚动 | [桌面展开](./nav-reference.jpg) · [手机子菜单](./drawer-reference.jpg) · [AppMenu](../../../components/AppMenu/index.vue) |
| 攻略筛选 | 选项数含全部。超过 6 项用带标签的单选下拉，较短列表保留 IwChoices。分类 ID 写入 URL，刷新和后退可恢复 | [手机筛选](./filter-reference.jpg) · [正式列表](../../../pages/articles/index.vue) |
| 语言 | 页头和登录页始终保留地球图标。菜单只显示 Nuxt i18n 启用的语言，当前项带对勾，再选一次收起并保留页面位置。旅行服务语言筛选、意向选择独立保留 | [手机语言菜单](./header-language.png) · [LanguageSelect](../../../components/LanguageSelect.vue) |
| 个人中心 | 1025px 起悬停或点击展开，1024px 及以下直接进入账户页。图标和菜单行至少 44px，使用暖白底、细线边和青绿选中态。退出操作用细线隔开。分类、语言、账户最多展开一个，Escape 收起并回到图标 | [游客](./header-guest.png) · [已登录](./header-member.png) · [IwHeaderMenu](../../../components/iw/HeaderMenu.vue) · [AppHeader](../../../components/AppHeader.vue) |
| 旅行定制 | 用暖白底和细线分隔表单、示例行程与四步流程。输入框与未选项用白底，选中项用品牌绿底白字。雾色留给常见问题区 | [定制表单](./custom-form-reference.png) · [CustomPlanZone](../../../pages/custom/components/CustomPlanZone.vue) |
| 日期 | 三种旅行询单复用 IwDatePicker。使用站点语言提示和青绿图标，日期框高 48px，日期格至少 44px。生日和账单筛选保留 IwInput 原生日期 | [起止日期](./enquiry-dates.png) · [手机日历](./calendar-reference.png) · [短屏日历](./calendar-short.jpg) · [控件复测](../../release/UI-CONTROLS.md) |

用户协议与隐私说明复用 [IwPolicy](../../../components/iw/Policy.vue)。[面包屑、标题和目录](./policy-reference.png) 共享左边线，标题下用细线分隔正文。仅在宽度超过 1024px 且高度超过 640px 时让章节目录吸顶。目录样式限定到 `.policy-toc`，避免影响同为 nav 的面包屑。询单使用 [IwPrivacyNote](../../../components/iw/PrivacyNote.vue)，点击隐私入口在新标签页阅读，保留原表单。小屏日历优先保留输入框，月份放不下时允许面板内部滚动。

路由决定当前选项时，服务端输出须在对应的 `option` 上体现 `selected`。可对照[商品分类与排序](../../../pages/product-list/index.vue)。同时验收直达、刷新、站内切换和从详情返回，检查筛选值与结果一致。

### 错误与恢复

[桌面 404](./error-desktop.jpg) · [手机 404](./error-mobile.jpg) · [手机 503](./error-retry.jpg) · [规范样张](./system.html#recovery) · [复测记录](../../release/ERRORS.md)

- [全屏错误页](../../../error.vue)与主站共用字标、漓江图、主题变量和英文语言包。单独渲染轻量页头，避免分类或账户接口故障再次中断。保留真实 HTTP 状态、一个 H1 和 noindex。主要动作直接用本地化链接，脚本未加载时也能返回。
- 404 详情页优先回对应目录。商品与活动仅在商城入口开启时推荐商城。401 提供登录，403 不展示受限资料。限流、超时、服务异常允许用户主动重试，禁止自动重复提交。
- [IwNotice](../../../components/iw/Notice.vue)显示局部短提示。读取失败用 `kind="error"` 和 `@retry`，无结果用默认样式和重置操作，无权查看或记录不存在沿用 `kind="restricted"`。账户、订单和商城继续从 [IwLoadState](../../../components/iw/LoadState.vue) 和 [IwRecords](../../../components/iw/Records.vue) 进入。提交反馈用 [useSiteFeedback](../../../composables/useSiteFeedback.ts)，只读失败有就地提示时避免重复弹窗。

## 5. 验收与交付

检查 320、390、720、721、834、1024、1025、1194、1440、1920 和宽屏。重点确认平板横竖切换、手机横滑首末项、键盘操作、窄屏英文换行、错误信息以及未填写、加载、成功、失败等状态。设计预览可用顶部菜单定位到具体组件并切换设备。

- [首页样稿](./home.html) 和 [规范样稿](./system.html) 使用相同的公共 CSS。设计数据与部分交互复用 [02A 预览](../homepage-concepts/refine/JADE.md)。这些 HTML 为本地样稿，禁止索引，不会发送表单。正式页面只复用视觉资产，按项目方式接入业务组件。
- 正式首页暂用漓江与茶馆概念图作为目的地插画，发布前核对素材并决定是否替换为实拍。人员、行程库与后台攻略来自接口。路线参考和三篇行前指南由站内英文文案维护。样稿中的人物图片与示例资料仅用于设计对照。图片与署名见 [02A](../homepage-concepts/refine/JADE.md) 和 [共用素材记录](../homepage-concepts/refine/README.md)。
- 双击 [index.html](./index.html) 即可查看。需要独立离线文件时，在仓库根目录执行 `node docs/design/iswink/pack.mjs <新的输出文件路径.html>`，不依赖外部包。打包命令保留已有文件。
