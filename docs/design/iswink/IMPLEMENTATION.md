# iswink v1.0 前台开发与验收

视觉数值以[视觉规范](./README.md)和 [tokens.css](../../../assets/css/iswink/tokens.css) 为准。正式行为看以下 Nuxt 页面。设计预览适合讨论构图，预览里的静态人员、假链接、脚本和 noindex 不能带入正式路由。

## 先选一份样板

| 场景 | 正式页面 | 复用重点 |
| --- | --- | --- |
| 首页 | [A08 · /en](../../../pages/index/index.vue) | 全景首屏、手动切换、兴趣选择、简短询单、三种服务、FAQ |
| 列表 | [A04 · /en/case](../../../pages/case/index.vue) | 分类、排序、无结果重置、路线卡片的示例与核实标记 |
| 详情 | [A03 · /en/case/编号](../../../pages/case/%5Bid%5D.vue) | 头图、行程、相关内容、既有登录与评论边界 |
| 表单 | [A06 · /en/custom](../../../pages/custom/components/CustomPlanZone.vue) | 目的地预填、日期选择、校验、附加选项与成功状态 |
| 轻量表单 | [首页询单](../../../pages/index/components/tour/AppTourCustom.vue) | IwInput、名称和邮箱校验、提交中、重试、成功弹窗 |

[桌面与手机首屏对照](./nuxt-reference.jpg) · [静态交互规范](./system.html)

### 公共实现

- [旅行布局](../../../layouts/travel.vue) 提供 `.iw`、跳过导航链接、全局导航、面包屑、main、页脚和客服。页面正文保留一个 H1。不要再嵌套 main。
- [公共样式](../../../assets/css/iswink/components.css) 提供可复用类。[travel.scss](../../../assets/css/iswink/travel.scss) 负责旧变量、Element Plus 与旅行站外框。只在本页变化的样式留在组件内。
- [品牌文件](../../../assets/brand/iswink/) 与 [BrandLogo](../../../components/BrandLogo/index.vue) 配套。浅底默认使用完整字标，深底传 `on-dark`。图片换版执行 `pnpm brand`，一并检查图标、logo 和分享图。旧品牌的环境变量覆盖仅用于历史对照。
- [组件目录](../../../components/iw/) 由 Nuxt 自动导入。目录名 iw 是组件名前缀。业务链接传入已本地化的 `$path('/custom')` 等路径。跨异步回调导航先在 setup 里保存 `useLocalePath()` 的返回值。

| 组件 | 用法 |
| --- | --- |
| IwPageIntro、IwSection | 页面 H1 与内容 H2。前者可选插图和斜体，后者可选 paper、mist、sand 分区及更多链接 |
| IwCard、IwStaffCard | 整卡链接。media 插槽放图片，默认槽放说明。人员无头像时用姓名缩写。行程和攻略复用 TripCard 与 GuideCard |
| IwRail | 宽屏沿用公共卡片网格，≤720px 横滑和首末按钮。提供 label，避免整页横滑 |
| IwChoices、IwOptions | 字符串 v-model。前者为文字筛选，后者为双列服务选项。勾选 optional 后允许清空 |
| IwButton、IwIcon | 主操作默认实心。次操作用 outline 或 link。传 to 渲染链接。提交传 type、loading。独立图标按钮补上可读名称 |
| IwInput、IwDialog | 字段使用字符串 v-model、label、error，跨列加 wide。弹窗使用布尔 v-model 与 title，支持 Escape 和焦点返回 |

## 同一份任务单给不同工具

将这段连同指定的正式样板路径和参考截图交给代码助手。工具无法访问工作区时手工附上文件。

```text
负责 [路由编号、路径、允许改动的文件]。用户在这页要完成 [主任务]。
先读 AGENTS.md、docs/design/iswink/README.md、docs/design/iswink/IMPLEMENTATION.md。
对照 [正式样板路径、同一版本的四端截图]。从 components/iw/ 和现有业务组件开始。
保留数据接口、翻译、SSR、SEO、权限、分析事件和订单流程。避免全局覆盖。
验收正常、空数据、长文案、失败、键盘和移动交互。只在本地模拟写请求。
交付变更文件、复用组件、截图、实际跑过的测试和未验证项。
```

同一批任务使用同一个提交和数据快照。公共组件改动由一人合并。两位成员先对同一小模块试作，审阅间距、字重、图片裁切、触控目标和报错状态，再按路由拆分。各工具对规则文件的自动发现方式不同，任务单要附上明确的文件路径。

## 本地复测

先确认本机环境配置的 API 可用。用项目当前 Node 与 pnpm，在一个终端运行生产构建及预览。若同一工作区已在运行预览服务，复用该服务或先隔离构建目录。

```powershell
pnpm build:prod
$env:HOST='127.0.0.1'
$env:PORT='3000'
node .output/server/index.mjs
```

在另一个终端执行以下命令。Python 3.10 以上。Playwright 与浏览器只需初始化一次。

```powershell
python -m pip install playwright
python -m playwright install chromium webkit
python scripts/check-iswink.py --url http://127.0.0.1:3000
python scripts/check-iswink.py --url http://127.0.0.1:3000 --browser webkit
```

- 打开 `.cache/iswink-review/index.html`，切换页面、设备与引擎。每个引擎保存 16 张长图和一份 review.json。可用 `--out` 分开存放两次验收结果，避免覆盖既有截图。
- 详情默认取首页第一条可用行程。对比时用 `--trip 编号` 固定行程。可用 `--pages home list` 只查指定页。测试依赖本地可访问的公开内容，接口返回会随数据更新。
- [检查脚本](../../../scripts/check-iswink.py) 限制到本地 Nuxt 服务，拦截浏览器写请求。首页模拟失败、重试与成功，完整定制页只验日期弹层、空表单与选卡。SSR 仍访问项目配置的公开读取接口。不会替代真实的询价、认证、订单、支付与真机测试。
- 主视口为 390×844、834×1194、1194×834 和 1440×900。补查 320、720、721、1024、1025、1441、1920、1921 宽度。脚本检查单一 SSR 主标题、主要区域横向溢出、关键操作和渲染异常。截图用于人工比较，版式审阅仍需检查长标题、图源、焦点和实际文案。
- 开发模式下可显式设置 `$env:NODE_ENV='development'` 后启动 `pnpm dev`。生产包需使用单独的终端构建。若需查看 SSR，使用上面的生产预览。
