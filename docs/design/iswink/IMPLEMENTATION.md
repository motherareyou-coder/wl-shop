# iswink v1.0 前台开发与验收

视觉数值以[视觉规范](./README.md)和 [tokens.css](../../../assets/css/iswink/tokens.css) 为准。正式行为看以下 Nuxt 页面。设计预览适合讨论构图，预览里的静态人员、假链接、脚本和 noindex 不能带入正式路由。

## 先选一份样板

| 场景 | 正式页面 | 复用重点 |
| --- | --- | --- |
| 首页 | [A08 · /en](../../../pages/index/index.vue) | 全景首屏、手动切换、兴趣选择、简短询单、三种服务、FAQ |
| 列表 | [A04 · /en/case](../../../pages/case/index.vue) | 分类、排序、无结果重置、路线卡片的示例与核实标记 |
| 详情 | [A03 · /en/case/编号](../../../pages/case/%5Bid%5D.vue) | 头图、行程、相关内容、既有登录与评论边界 |
| 表单 | [A06 · /en/custom](../../../pages/custom/components/CustomPlanZone.vue) | 目的地预填、日期选择、校验、附加选项与成功状态 |
| 当地陪同与全套服务 | [/en/companion](../../../pages/companion/index.vue) · [/en/full](../../../pages/full/index.vue) | IwService、IwEnquiryForm 与 IwFaq。前者登录后提交，后者允许游客使用邮箱 |
| 团队与个人 | [/en/staff](../../../pages/staff/index.vue) · [成员详情](../../../pages/staff/%5Bid%5D.vue) | 语言、专长、文字搜索，人员头像与城市替代图，指定意向人员及动态的权限边界 |
| 攻略与阅读 | [/en/articles](../../../pages/articles/index.vue) · [攻略详情](../../../pages/articles/%5Bid%5D.vue) | 分类 URL、动态标题、无结果 noindex、富文本净化与同目的地行程 |
| 轻量表单 | [首页询单](../../../pages/index/components/tour/AppTourCustom.vue) | IwInput、名称和邮箱校验、提交中、重试、成功弹窗 |
| 登录和账户安全 | [登录注册](../../../pages/login/index.vue) · [密码表单](../../../components/iw/PasswordForm.vue) | 复用 login 布局。验证码倒计时、错误提示、密码显隐、原页面回跳 |
| 个人中心和记录 | [个人中心](../../../pages/user/index.vue) · [我的旅行](../../../pages/user/my-travel/index.vue) | 复用 travel 布局和 IwAccount。查询参数保存选中分类和页码 |
| 询单、预订单和正式订单 | [询单](../../../components/iw/InquiryDetail.vue) · [旅行订单](../../../components/iw/BookingDetail.vue) · [商城订单](../../../pages/user/orderview/%5Bid%5D.vue) | 事实字段、分项费用、行程、沟通记录、收货信息和状态操作 |
| 付款和分享 | [旅行付款](../../../pages/user/payment/%5BlineId%5D.vue) · [分享](../../../pages/share/travel-order/%5Bid%5D.vue) | 核实付款行与金额。分享视图只取行程字段，保留后端访问限制 |

[第一批首屏对照](./nuxt-reference.jpg) · [服务、团队和攻略首屏](./travel-reference.jpg) · [第二批验收](./TRAVEL-QA.md) · [静态交互规范](./system.html)

[第三批账户与订单首屏](./account-reference.jpg) · [四端复测、交互清单及未覆盖项](./ACCOUNT-QA.md)

### 公共实现

- [旅行布局](../../../layouts/travel.vue) 提供 `.iw`、跳过导航链接、全局导航、用户中心面包屑、main、页脚和客服。公开详情在获取标题后渲染 IwBreadcrumb。页面正文保留一个 H1。不要再嵌套 main。
- [公共样式](../../../assets/css/iswink/components.css) 提供可复用类。[travel.scss](../../../assets/css/iswink/travel.scss) 负责旧变量、Element Plus 与旅行站外框。只在本页变化的样式留在组件内。
- [品牌文件](../../../assets/brand/iswink/) 与 [BrandLogo](../../../components/BrandLogo/index.vue) 配套。浅底默认使用完整字标，深底传 `on-dark`。图片换版执行 `pnpm brand`，一并检查图标、logo 和分享图。旧品牌的环境变量覆盖仅用于历史对照。
- [组件目录](../../../components/iw/) 由 Nuxt 自动导入。目录名 iw 是组件名前缀。业务链接传入已本地化的 `$path('/custom')` 等路径。跨异步回调导航先在 setup 里保存 `useLocalePath()` 的返回值。

| 组件 | 用法 |
| --- | --- |
| IwPageIntro、IwSection | 页面 H1 与内容 H2。前者可选插图和斜体。后者可用 `accent` 传入青绿色标题尾词，支持 paper、mist、sand 分区及更多链接 |
| IwCard、IwStaffCard | 整卡链接。media 插槽放图片，默认槽放说明。人员无头像时使用 IwPortrait 的城市风景与姓名缩写。指定人员按钮与资料链接同级。行程和攻略复用 TripCard 与 GuideCard |
| IwBreadcrumb | 公开详情由页面传入 items，与 route.meta.breadcrumb 共用数据。小屏保留首页与列表入口，长标题在正文完整展示 |
| IwService、IwEnquiryForm | 场景、城市和人员偏好在表单可见。两种询价保留各自的接口、日期必填规则和成功跳转。数字和搜索框复用 IwInput。2026-12-24 起显示美元起价（数值来自后台「页面文案 → 服务起价」）：首屏按钮下方一行粗体起价加灰色估算说明，四个场景卡的说明下一行粗体起价，≤720px 的底部快捷条分两行（起价在上、按钮在下）；首页「三种服务方式」每个选项的说明下一行粗体起价。首页对应的实现是 `pages/index/components/tour/AppTourCompanion.vue` |
| [IwDatePicker](../../../components/iw/DatePicker.vue) | 三种旅行询单共用。日期值为 `YYYY-MM-DD`，清空为空串。起止日用 `min` 约束本地日期，独立字段传入 label、placeholder、error 和必填状态，用 `v-model:invalid-entry` 拦截格式错误。定制页沿用 el-form-item 的标签和校验 |
| IwTeamCta、IwGuideCta | 团队的两种服务入口与攻略的定制入口。避免将业务跳转放进通用 IwSection |
| IwMoments、IwFaq | 动态由成员编号和关联用户编号驱动。问答使用原生 details 和 summary，首页的结构化数据和展示内容同源。首页传 `accented` 强调标题尾词、展开项和箭头，其他页面保留默认样式 |
| IwRail | 宽屏沿用公共卡片网格，≤720px 横滑和首末按钮。提供 label，避免整页横滑 |
| IwChoices、IwOptions | 字符串 v-model。前者为文字筛选，后者为双列服务选项。勾选 optional 后允许清空 |
| IwButton、IwIcon | 主操作默认实心。次操作用 outline 或 link。传 to 渲染链接。提交传 type、loading。独立图标按钮补上可读名称 |
| [IwHeaderMenu](../../../components/iw/HeaderMenu.vue) | 个人中心与语言共用。面板打开时发出 `open`，由 AppHeader 关闭其余菜单，含分类。使用 `iw-icon`、`IwIcon` 及链接或按钮。按[页头菜单规范](./HEADER.md)核对断点、焦点、触屏与登录状态 |
| IwInput、IwDialog | 字段使用字符串 v-model、label、error，跨列加 wide。弹窗使用布尔 v-model 与 title，支持 Escape 和焦点返回 |
| IwAccount、IwFacts | 根组件提供唯一 H1 和返回链接。列表页可选 photo。详情页通过 actions 放状态和操作。字段按 label、value 传入，保留零值，缺失时隐藏 |
| IwLoadState、IwEmptyList、IwPager | 先区分加载、失败、无访问权或记录不存在，再处理列表为空。用 change 事件更新页码，重试按钮触发 refresh |
| IwServiceLine、IwItinerary、IwShopItem | 旅行服务、分日行程和商城商品分开渲染。旅行按原有分值处理，商城金额复用 ProductPrice |
| IwProfileForm、IwPasswordForm、CodeSender | 在账户页用 IwDialog 承载编辑。密码模式为 recovery、first、change，登录邮箱验证码和密码验证码沿用原有场景号 |

账户内页的栅格、状态和费用汇总复用 [account.css](../../../assets/css/iswink/account.css)，由 IwAccount 引入。宽度超过 1024px 时左侧看详情、右侧看费用和操作，较窄时按阅读顺序单列。720px 及以下的旅行记录分类排成两行，隐藏列表缩略图，保留名称、日期和状态。登录页小屏只保留窄幅风景，表单保持原有顺序。不同屏宽共用组件和状态。

## 同一份任务单给不同工具

将这段连同指定的正式样板路径和参考截图交给代码助手。工具无法访问工作区时手工附上文件。

```text
负责 [路由编号、路径、允许改动的文件]。用户在这页要完成 [主任务]。
先读 AGENTS.md、docs/design/iswink/README.md、docs/design/iswink/IMPLEMENTATION.md。
涉及页头、分类导航、个人中心入口或语言选择时，再读 docs/design/iswink/HEADER.md 并按其中的清单验收。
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

- 打开 `.cache/iswink-review/index.html`，切换页面、设备与引擎。默认每个引擎覆盖九个有公开路由的页面，保存 36 张长图和一份 review.json。运行下方验收样例时，每个引擎另存 8 张长图。可用 `--out` 分开存放两次验收结果，避免覆盖既有截图。
- 详情默认取首页第一条可用行程。对比时用 `--trip 编号` 固定行程。团队详情默认取列表首位，也可用 `--staff 编号`。可用 `--pages home list` 只查指定页。测试依赖本地可访问的公开内容，接口返回会随数据更新。
- [检查脚本](../../../scripts/check-iswink.py) 限制到本地 Nuxt 服务，拦截浏览器写请求。首页模拟失败、重试与成功，完整定制页只验日期弹层、空表单与选卡。两张服务页模拟游客登录或邮箱询单，校验提交数据和成功跳转。SSR 仍访问项目配置的公开读取接口。不会替代真实的询价、认证、订单、支付与真机测试。
- 主视口为 390×844、834×1194、1194×834 和 1440×900。补查 320、720、721、1024、1025、1441、1920、1921 宽度。脚本检查单一 SSR 主标题、主要区域横向溢出、关键操作和渲染异常。截图用于人工比较，版式审阅仍需检查长标题、图源、焦点和实际文案。
- 开发模式下可显式设置 `$env:NODE_ENV='development'` 后启动 `pnpm dev`。生产包需使用单独的终端构建。若需查看 SSR，使用上面的生产预览。

### 攻略样例验收

内容库为空时，保留正式列表的空态及 noindex。启动独立预览来检查有内容时的布局。下面的 3000 指上面的正式配置本地预览端口。只读样例服务仅绑定本机，独立预览使用相同构建产物，两条命令分别用不同终端运行。

```powershell
python scripts/iswink-guide-fixture.py --source 3000
```

```powershell
$env:NUXT_PUBLIC_API_BASE_PROXY_PATH='http://127.0.0.1:3290/app-api'
$env:HOST='127.0.0.1'
$env:PORT='3291'
node .output/server/index.mjs
```

仅在样例预览的终端设置上述接口地址。不要写进部署配置。在测试终端执行下列命令。样例页会在预览器标注，仅测试分类、阅读和关联行程。

```powershell
python scripts/check-iswink.py --url http://127.0.0.1:3000 --sample-url http://127.0.0.1:3291
python scripts/check-iswink.py --url http://127.0.0.1:3000 --sample-url http://127.0.0.1:3291 --browser webkit
```
