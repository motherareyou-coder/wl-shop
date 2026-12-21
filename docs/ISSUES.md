# 首页及全局问题清单

> 本文档记录从首页及全局代码扫描中提炼的问题，按 **SEO 影响** 和 **改动成本** 双维度分级。
> 处理原则：**SEO 最高优先级** —— 凡影响搜索排名的问题优先处理。
> 处理流程：在 `OPTIMIZATION_PLAN.md` 中立项 → 在本表勾选状态 → 提交时遵守 `docs/SEO_GEO_GUIDELINES.md`。
>
> 状态图例：⬜ 待处理 / 🔄 处理中 / ✅ 已完成 / ⏭️ 暂不处理

---

## 一、SEO 类问题（最高优先级，影响搜索排名）

> 这类问题直接损害 Google 收录、AI 引擎引用、Core Web Vitals，**必须优先解决**。

### S-01 首页缺少 `<h1>` 标签 ✅
- **位置**：`pages/index/index.vue` 全文无 `<h1>`
- **现状**：区块标题用 `<h2>`（AppSpecial/AppFeature），首页无唯一 `<h1>`
- **影响**：SEO P0 级缺陷。搜索引擎无法识别页面主题，排名信号缺失
- **规范引用**：`SEO_GEO_GUIDELINES.md` §2.4（每页唯一 `<h1>`，与 title 呼应）
- **修复方向**：首页新增 `<h1 class="sr-only">` 包含核心关键词（如 "Surprise Gifts for Love | iswink"），与 `useSEO` 的 title 呼应

### S-02 404 软重定向到首页 ✅
- **位置**：`middleware/redirect-404-to-home.global.ts`
- **现状**：`to.matched.length === 0` 时 `navigateTo('/')`
- **影响**：soft 404。搜索引擎将"404 但返回首页"判为低质页，可能全站降权
- **规范引用**：`SEO_GEO_GUIDELINES.md` §2.1（404 必须返回真实 404 状态码）
- **修复方向**：渲染真实 `error.vue` 并返回 404 状态码，不重定向

### S-03 `DOMAIN_URl` 拼写错误（影响 hreflang）✅
- **位置**：`nuxt.config.ts:180`（i18n.baseUrl 引用）
- **现状**：环境变量名疑似拼写错误，可能导致 hreflang 基础 URL 不正确
- **影响**：hreflang 失效 → 多语言版本不被搜索引擎正确关联
- **规范引用**：`SEO_GEO_GUIDELINES.md` §5.1（hreflang 双向自引用必须正确）
- **修复方向**：核对环境变量名，统一为 `DOMAIN_URL`

### S-04 `app.vue` 的 `useSeoMeta` description/ogImage 被注释 ✅
- **位置**：`app.vue`（顶层兜底 SEO）
- **现状**：社交分享兜底 meta 缺失
- **影响**：社交平台分享时无兜底描述/图片，影响社交信号（间接影响 SEO）
- **规范引用**：`SEO_GEO_GUIDELINES.md` §2.2（meta 兜底策略）
- **修复方向**：取消注释，从 `seoConfig` 取默认值兜底

### S-05 商品详情缺 aggregateRating ⏭️
- **位置**：`pages/product/[id].vue` 的 Product schema
- **现状**：Product JSON-LD 只有 offers，无 aggregateRating
- **影响**：AI 引擎（ChatGPT/Perplexity/Google AI Overviews）极爱引用带评分的商品；缺评分降低被引用率
- **规范引用**：`SEO_GEO_GUIDELINES.md` §3.2 + §4.2（评分数据喂给 aggregateRating）
- **修复方向**：`useSEO` 扩展 `reviewCount`/`reviewRating`，Product schema 补 aggregateRating

### S-06 商品列表页 useSEO 变量 TDZ 隐患 ✅
- **位置**：`pages/product-list/index.vue:25-39`
- **现状**：`useSEO` 引用 `curCat.value`/`keyword.value`，但这两个 ref 在 useSEO **之后**才声明（TDZ）
- **影响**：SEO meta 可能取到初始空值而非实际分类/关键词 → title/description 不准
- **规范引用**：`SEO_GEO_GUIDELINES.md` §7.3（先声明响应式变量，后调用 useSEO）
- **修复方向**：调整声明顺序，或改用 computed 派生

### S-07 无页面缓存（SWR），每次 SSR 全量渲染 ⬜
- **位置**：`nuxt.config.ts` nitro.routeRules
- **现状**：无 `swr` / `isr` 配置
- **影响**：TTFB 偏高，影响 Core Web Vitals；爬虫频繁触发 SSR 压力大
- **规范引用**：`SEO_GEO_GUIDELINES.md` §6.4（routeRules SWR 配置规范）
- **修复方向**：首页/列表/详情页加 `swr: 3600` 或 ISR

### S-08 缺少 `llms.txt`（AI 引擎可读性）✅
- **位置**：`public/` 根目录
- **现状**：无 AI 引擎专用入口文件
- **影响**：部分 AI 引擎（2025 起）读取 llms.txt 获取站点结构，缺失降低 AI 可发现性
- **规范引用**：`SEO_GEO_GUIDELINES.md` §4.3（llms.txt 规范）
- **修复方向**：生成 `public/llms.txt`，描述站点核心内容与结构

### S-09 缺少 FAQ/HowTo 结构化数据 ✅
- **位置**：首页/文章页
- **现状**：仅有 Product/Article/Organization/Breadcrumb schema，无 FAQPage/HowTo
- **影响**：FAQ 是 AI 引擎引用率最高的 schema 类型之一
- **规范引用**：`SEO_GEO_GUIDELINES.md` §3.1 + §4.2（FAQ/HowTo schema）
- **修复方向**：文章页/帮助页补 FAQ schema；`useSEO` 扩展 FAQ 入参

---

## 二、代码规范类问题（中等优先级，影响可维护性）

### C-01 AppExclusive 不用 `useAPI`（违反 API 规范）⏭️
- **2026-12-21 复核**：首页改版后 `AppExclusive.vue` 已没有任何页面引用，问题随之下线；文件仍在 `pages/index/components/`，待清理（见七-12）
- **位置**：`pages/index/components/AppExclusive.vue:21`
- **现状**：裸 `useAsyncData` + `useNuxtApp().$api`，4 个区块里唯一不规范
- **影响**：API 调用方式不统一，SSR 一致性无保障
- **规范引用**：`CLAUDE.md` 风格基线（API 调用统一用 useAPI）
- **修复方向**：改用 `useAPI`

### C-02 AppExclusive `goDetail` 路径拼写错误 `/produtct/` ⏭️
- **2026-12-21 复核**：随 `AppExclusive` 下线，见 C-01
- **位置**：`pages/index/components/AppExclusive.vue:134`
- **现状**：`router.push($path('/produtct/...'))` 多了一个 `t`
- **影响**：秒杀类商品的点击跳转永远是 404 → 软重定向首页（叠加 S-02 问题）
- **修复方向**：改为 `/product/`

### C-03 AppExclusive `next()`/`prev()` 硬编码 3 次翻页 ⏭️
- **2026-12-21 复核**：随 `AppExclusive` 下线，见 C-01
- **位置**：`pages/index/components/AppExclusive.vue:112-128`
- **现状**：连调 3 次 `slideNext()` 实现"一次翻 3 格"，若数据不是 3 的倍数会越界
- **影响**：边界 bug，数据量变化时翻页错乱
- **修复方向**：用 `slidesPerGroup: 3` 配置或基于实际分组数计算

### C-04 `index.scss` 739 行栅格 modifier 重复严重 ⬜
- **位置**：`pages/index/index.scss`
- **现状**：每个 modifier × 5 个断点媒体查询，大量重复
- **影响**：布局改动成本极高，维护困难
- **修复方向**：迁移到全局 `site-grid.scss` 的通用 modifier 体系，或抽 mixin 复用

### C-05 区块标题样式三套不统一 ⏭️
- **2026-12-21 复核**：首页改版后区块标题统一由 `IwPageIntro` / `IwSection` 提供，这三套旧标题所在组件已无页面引用
- **位置**：AppSpecial 用 `store-title`、AppExclusive 用 `exclusive-offers__header`、AppFeature 用 `feature-tab-title`
- **影响**：视觉不一致，后续统一改样式要改 3 处
- **修复方向**：抽公共 `<AppSectionTitle>` 组件 + 统一 BEM 类名

### C-06 骨架屏样式 4 处重复 ⏭️
- **2026-12-21 复核**：加载骨架统一由 `IwLoadState` 提供，旧首页组件里的几份已无页面引用
- **位置**：AppSwiper/AppFeature/AppSpecial/AppExclusive + index.vue 各写一遍 `@keyframes loading`
- **影响**：代码重复，样式不一致
- **修复方向**：抽公共 `<AppSkeleton>` 组件 + 全局 `.skeleton` 类

### C-07 `var.scss` 变量定义重复且冲突 ⬜
- **2026-12-21 复核**：重复定义仍在，但改版后 `var.scss` 只作旧外壳组件和 Element Plus 的桥接层——`assets/css/iswink/travel.scss` 在 `.travel-layout.iw` 下把这些变量指到 `--iw-*`，新页面不再读它们，影响范围缩小
- **位置**：`assets/css/var.scss`
- **现状**：`--brand-orange: #ff6900` 与 `--primary-base: #ff6700`、`--background-primary` 同时存在，且部分变量重复定义（如 `--shadow-black-a30` 出现两次）
- **影响**：色彩体系不统一，改主题要改多处
- **修复方向**：统一为一套命名空间（如统一用 `--brand-*` 或 `--primary-*`），删除重复定义

### C-08 AppExclusive `goDetail` 入参无类型 ⏭️
- **2026-12-21 复核**：随 `AppExclusive` 下线，见 C-01
- **位置**：`pages/index/components/AppExclusive.vue:132` `function goDetail(item)`
- **现状**：`item` 无类型注解（违反 TypeScript 规范）
- **修复方向**：定义返回类型接口，`item: ExclusiveItem`

---

## 三、性能类问题（中等优先级，影响 Core Web Vitals）

### P-01 `app.vue` 每页注入内联 SVG sprite ⬜
- **位置**：`app.vue`
- **现状**：每个页面 `<body>` 注入 ~2KB SVG sprite（圆角裁剪用）
- **影响**：增加 DOM 节点，微小影响渲染
- **修复方向**：评估是否可用 CSS `clip-path` 替代，或抽成外部 SVG symbol 文件

### P-02 首屏图片未声明 fetchpriority ✅
- **2026-12-21 复核**：首页首屏改为 `AppTourBanner`，首张图已带 `fetchpriority="high"`；`AppSwiper` 已无页面引用
- **位置**：AppSwiper 首屏轮播图
- **现状**：用 `loading="lazy"`，无 `fetchpriority="high"`
- **影响**：LCP 元素加载优先级不够，影响 LCP 指标
- **规范引用**：`SEO_GEO_GUIDELINES.md` §6.1（LCP 图片 eager + fetchpriority high）
- **修复方向**：首屏 LCP 图 `loading="eager" fetchpriority="high"`，并声明尺寸

### P-03 图片尺寸声明不全（CLS 隐患）⬜
- **位置**：多处 `NuxtImg`/`AppImage` 未声明 width/height
- **现状**：部分图片无尺寸，加载后布局偏移
- **影响**：CLS 指标超标
- **规范引用**：`SEO_GEO_GUIDELINES.md` §6.2（所有图必须声明 width/height）
- **修复方向**：全局排查补全尺寸；`AppImage` 组件内置尺寸兜底

---

## 四、i18n / 多语言类问题（GEO 相关）

### I-01 仅启用 `en` 一种语言 ✅
- **位置**：`nuxt.config.ts:186-306`
- **现状**：`locales` 数组只保留 `en`，其余 14 种全部注释
- **影响**：当前无多语言 → GEO（地理定位）能力未启用；未来扩展需重启配置
- **规范引用**：`SEO_GEO_GUIDELINES.md` §5（多语言扩展检查清单）
- **修复方向**：按业务需要逐步启用，每次启用跑 §5.5 检查清单

### I-02 hreflang `x-default` 缺失 ✅
- **位置**：`composables/useSEO.ts:128-135`（alternateLinks）
- **现状**：生成 hreflang 列表但无 `x-default` 兜底
- **影响**：搜索引擎不知道默认语言版本
- **规范引用**：`SEO_GEO_GUIDELINES.md` §5.1（必须含 x-default）
- **修复方向**：alternateLinks 补 `x-default` 指向默认语言首页

---

## 五、响应式 / 多端兼容类问题

### R-01 响应式机制文档化缺失（已通过规范补齐）✅
- **位置**：全项目
- **现状**：项目存在 3 种响应式写法（双组件动态切换 / v-if 分支 / CSS 媒体查询），但无文档说明何时用哪种，易导致新代码风格混乱
- **处理**：已在 `CLAUDE.md` 约束 3 + 响应式开发规范中完整记录三种模式及选择决策
- **状态**：✅ 规范已建立，后续开发遵守

### R-02 SSR 阶段 deviceType 为空，动态组件首屏不渲染 ⏭️
- **2026-12-21 复核**：PC / Mobile 双组件已全部移除，页面内容不再依赖 `deviceType` 渲染；SSR 阶段的设备状态改由 `plugins/device.server.ts` 按 user-agent 设定（见 `docs/RESPONSIVE.md` §5）
- **位置**：`pages/product/[id].vue:388` 等用 `<component :is>` 的页面
- **现状**：`useAppStore().deviceType` 在 SSR 阶段为空字符串（服务端无 window），动态组件不渲染 → 商品详情等页面的 SSR HTML 可能缺少关键内容
- **影响**：SEO 隐患 —— 若 SEO 关键内容（商品标题/价格/描述）只在 PC.vue/Mobile.vue 里，SSR HTML 会缺失，爬虫抓不到
- **规范引用**：`CLAUDE.md` 响应式开发规范（SSR 注意事项）
- **修复方向**：核查商品详情 SSR HTML 是否含关键内容；若有缺失，把 SEO 关键内容提到 SSR 可见层，或用模式 C

### R-03 双组件模式数据请求重复风险 ⏭️
- **2026-12-21 复核**：双组件已不存在，见 R-02
- **位置**：各 PC.vue / Mobile.vue 组件
- **现状**：规范要求 PC/Mobile 共享状态用 v-model 传递，但需核查现有双组件是否存在各自重复请求接口的情况
- **影响**：重复请求浪费性能，数据不一致风险
- **规范引用**：`CLAUDE.md` 响应式开发规范 模式 A（禁止子组件各自重复请求）
- **修复方向**：排查双组件，数据请求统一提到父组件，子组件只接收 props

### R-04 CSS 变量断点与 JS 断点阈值需对齐确认 ✅
- **2026-12-21 复核**：JS 断点只剩导航、客服等外壳组件和请求头 `terminal` 在用，页面内容不依赖它；已写进 `docs/RESPONSIVE.md` §2.2
- **位置**：`useAppStore()` (720px) vs `var.scss` (720/1024/1440/1920)
- **现状**：JS 断点只有 720 一档（PC/Mobile 二分），CSS 有 5 档。平板（721-1024）在 JS 层被归为 PC，但 CSS 层有独立样式
- **影响**：平板设备的 JS 逻辑（如 isPC=true）与 CSS 表现（平板样式）可能不完全匹配
- **规范引用**：`CLAUDE.md` 响应式开发规范（断点体系）
- **修复方向**：评估是否需要在 JS 层增加平板判断（如 `isTablet`），或明确平板走 PC 逻辑

---

## 五-2、功能完整性类问题（业务闭环相关）

> 这类问题不阻塞主流程，但影响功能可用性或业务闭环，需后端配合或后续迭代处理。

### F-01 旅行订单分享功能失效（后端缺匿名接口）⬜
- **位置**：`pages/share/travel-order/[id].vue:19-25` + 后端 `yudao-module-travel`
- **现状**：
  - 分享页调用 `useTravelOrderApi().get(id)` → `travel/order/get`，这是**用户私域接口**（需登录态 + 归属校验）
  - 但分享场景是**匿名访问**（对方收到链接直接打开，无 token）
  - 代码注释已标注该问题（`[id].vue:23-24`："分享页不要求登录，但后端需要归属校验——匿名访问可能返回空。后续后端需提供匿名可访问的分享详情接口"）
- **影响**：
  - 用户在 `pages/user/travel-order/[id].vue` 点"分享"生成的链接，对方打开后**永远命中 fallback 兜底页**（`[id].vue:35-40` 的"精彩的旅行行程"通用文案），看不到实际行程内容
  - 分享功能实际不可用，影响拉新转化
- **触发路径**：旅行订单详情页 → 点"分享" → 复制 `/share/travel-order/{id}` 链接 → 对方打开 → fallback 页（非真实行程）
- **修复方向**：
  1. **后端**：新增匿名可访问的分享详情接口，如 `GET /travel/order/share-get?id={id}`，返回**脱敏后**的订单信息（行程概览/目的地/日期，**不含**金额/用户隐私/联系方式），需后端 `yudao-module-travel` 开发
  2. **前端**：`pages/share/travel-order/[id].vue` 改调新接口；确认脱敏字段后调整展示
- **临时措施**：暂不处理，分享按钮可保留（不报错），但用户分享出去的链接为兜底页
- **关联文件**：`pages/user/travel-order/[id].vue:69-73`（shareOrder 生成链接）、`pages/share/travel-order/[id].vue`（分享页）

### F-02 客户案例详情接口（当前用静态数据兜底） ✅
- **位置**：`pages/case/[id].vue` + `config/tour-cases.ts` + 后端 `yudao-module-travel`
- **现状**：
  - 详情页 `pages/case/[id].vue` 当前从本地静态数据 `config/tour-cases.ts` 的 `getCaseById(id)` 取数据
  - 首页 `AppTourCustom.vue` 也从同一份静态数据 `tourCases` 渲染卡片列表
  - 代码中已预留 API 调用位（注释 `// const { data: detail } = await useAPI<TourCase>('travel/case/get', { params: { id } })`）
- **影响**：案例内容目前不可后台编辑，需改代码发版才能更新
- **修复方向**：
  1. **后端**：新增案例管理接口，建议复用 `promotion/article` 文章体系（新增"客户案例"分类 categoryId），或独立 `travel/case` 模块：
     - `GET /travel/case/page`（列表，首页用）
     - `GET /travel/case/get?id={id}`（详情，详情页用）
  2. **前端**：`AppTourCustom.vue` 和 `pages/case/[id].vue` 改调新接口，`config/tour-cases.ts` 保留作 SSR 兜底
- **关联文件**：`pages/case/[id].vue`、`pages/index/components/tour/AppTourCustom.vue`、`config/tour-cases.ts`

### F-03 服务团队详情接口 ✅
- **位置**：`pages/staff/[id].vue` + `config/tour-staff.ts` + 后端 `yudao-module-travel`
- **现状**：
  - 详情页 `pages/staff/[id].vue` 当前从本地静态数据 `config/tour-staff.ts` 的 `getStaffById(id)` 取数据
  - 首页 `AppTourCompanion.vue` 也从同一份静态数据 `tourStaff` 渲染卡片列表
  - 代码中已预留 API 调用位（注释 `// const { data: detail } = await useAPI<TourStaff>('travel/staff/get', { params: { id } })`）
- **影响**：团队成员信息目前不可后台编辑，需改代码发版才能更新
- **修复方向**：
  1. **后端**：新增服务团队管理接口，建议独立 `travel/staff` 模块（团队成员有 rating/orders/skills 等专属字段，不适合复用 article）：
     - `GET /travel/staff/page`（列表，首页用）
     - `GET /travel/staff/get?id={id}`（详情，详情页用）
  2. **前端**：`AppTourCompanion.vue` 和 `pages/staff/[id].vue` 改调新接口，`config/tour-staff.ts` 保留作 SSR 兜底
- **关联文件**：`pages/staff/[id].vue`、`pages/index/components/tour/AppTourCompanion.vue`、`config/tour-staff.ts`

### F-04 全套尊享组合提交接口 ✅
- **位置**：`pages/full/index.vue` + 后端 `yudao-module-travel`
- **现状**：
  - `/full` 页（行程定制 × 陪侍组合）表单当前对接通用需求接口 `travel/inquiry/create`
  - 组合标识方式：`needEscort: true` + `specialRequirements` 首行拼接 `【全套尊享】行程定制 + 陪侍服务` 文本 + `preferences` 携带陪侍场景/语言 JSON
  - `endDate`（返回日期）接口无字段，暂拼进 `specialRequirements`
- **影响**：
  - 后端无法结构化区分组合线索（靠文本前缀识别，报表/派单依赖人工判断）
  - 返回日期等组合专属字段不可查询
- **修复方向**：
  1. **后端**：`travel/inquiry` 增加组合字段（建议 `serviceType` 枚举 `custom/escort/full` + `endDate`），或独立 `travel/full-inquiry/create`
  2. **前端**：`pages/full/index.vue` submit() 按新字段提交，去掉文本拼接
- **关联**：参考价 ¥5,800 与数据带数字为前端占位，**待运营核准后改 `locales/*/travel.full.heroPrice/barPrice/stats`**
- **关联文件**：`pages/full/index.vue`、`locales/zh.ts`、`locales/en.ts`

---

## 六、待处理优先级建议

按 **SEO 影响 × 改动成本** 排序，建议处理顺序：

| 优先级 | 问题编号 | 理由 |
|---|---|---|
| 🔴 立即 | S-01, S-02, C-02 | SEO P0 + 简单修复，收益最大 |
| 🔴 立即 | S-03, S-04 | 配置类修复，成本极低 |
| 🔴 立即 | R-02 | SSR 关键内容缺失，直接影响 SEO 收录 |
| 🟠 本期 | S-05, S-06, S-08, S-09 | GEO/AI 引擎核心能力 |
| 🟠 本期 | I-02 | hreflang 完整性 |
| 🟠 本期 | R-03, R-04 | 响应式数据一致性、平板断点对齐 |
| 🟡 后续 | S-07, P-01, P-02, P-03 | 性能优化 |
| 🟡 后续 | C-01, C-03 ~ C-08 | 代码规范，改版时顺带处理 |
| 🔵 待后端 | F-01 | 旅行订单分享功能，需后端新增匿名分享接口，前端无法单独修复 |
| 🔵 待后端 | F-02, F-03, F-04 | 案例/团队详情接口，当前前端已用静态数据兜底，接口就绪后切换；组合提交接口当前复用 inquiry |
| 🟢 按需 | I-01 | 业务驱动，需业务决策 |
| ✅ 已完成 | R-01 | 响应式规范已建立 |

> 2026-12-10：上表大部分条目已处理，逐条状态见各条目标题后的图标；仍在 ⬜/⏭️ 的有 S-05、S-07、C-01、C-03 ~ C-08、P-01 ~ P-03、R-02 ~ R-04、F-01。

---

## 七-2、2026-12-10 处理记录与新增问题（SEO 技术硬伤清理 + 数据清理）

**本次已处理**（前后对比数据见当次汇报）：

- 页面体积：首页 HTML 933KB → 140KB。原因是 Nuxt 默认把全局样式（含整套 Element 主题，约 530KB）内联进每个页面，改为外链可缓存文件（`features.inlineStyles: false`）
- 结构化数据：`useSEO` 把 JSON-LD 写在 `meta` 字段下，实际输出成无效标签，面包屑 / 商品 / 机构结构化数据从未输出过 → 改挂 `script`；新增 Article、ProfilePage；评分只在页面有真实评价时输出
- 可收录页面改服务端渲染：案例、陪侍师的列表与详情，首页案例区与团队区，/companion 团队区，/full 团队与案例区，/custom 案例区
- 站点只开放英文路由，`/zh/**` 301 到 `/en/**`；`/en/packages/**` 临时 302 到 `/en/custom`（该页仍是中文占位数据）
- `pages/` 下 63 个组件文件和 4 个 `.ts` 工具文件被 Nuxt 注册成了页面（多出 60 多个空页面并进了 sitemap）→ `pages:extend` 钩子统一剔除
- sitemap：调后端接口时漏了 `/app-api` 前缀，后端返回「未登录」，代码当成没有数据 → **sitemap 里从来没有过商品和文章详情页**；已修复，并按页面类型设置优先级、用真实时间做 lastmod
- 404 页、测试页（已删除）、分享页、营销页不再可收录；已下线 / 不存在的商品、文章、陪侍师返回真实 404
- SEO 文案从「礼品商城」改为「中国私人定制旅行 + 陪行」；标题里不再重复写品牌名（SEO 模块会自动追加）
- 英文站去除硬编码中文：首页陪伴服务区的示意对话与流程步骤、陪侍师页筛选项与团队介绍、案例页标签、分享页
- 移除占位 / 未核实的信任内容：案例页「权威媒体推荐」、评价数与满意度、案例固定 5 星、没有关联订单的「已验证订单」标记、写死的「王规划师」

**新增待处理：**

| 编号 | 问题 | 位置 | 影响 | 修复方向 |
|---|---|---|---|---|
| N-01 ⬜ | 文章列表是浏览器端渲染，服务端 HTML 里没有文章 | `pages/articles/index.vue`（`<app-list :method>`） | 攻略页是长尾词主力，列表进不了搜索引擎 | 写攻略时一并改成服务端取数（用户此前决定该页暂不动） |
| N-02 ⬜ | `/packages` 整页是中文静态占位数据，每日行程没有文案 key | `config/tour-packages.ts`、`pages/packages/**` | 已临时 302 到 /custom | 套餐与价格核实后翻译，再删掉 routeRules 里的跳转 |
| N-03 ⬜ | 两套文章体系 id 重叠：导航链接的是 mall-article 的 id，详情页原先先查旧文章体系，id 7–11 的攻略会被同号旧文章顶掉 | `pages/articles/[id].vue` | 已改成先查 mall-article；新旧体系仍未在 URL 上分开 | 后续给旧文章（会员说明）单独的地址前缀 |
| N-04 🔵 | 案例详情对不存在的 id 后端返回 500（NPE）；公开接口不返回 orderId | 后端 `promotion/case-share` | 页面无法返回 404；「已验证订单」标记无法恢复 | 后端：查不到返回 `data: null`，page / get 返回 `orderId` |
| N-05 🔵 | 站点没有正式 `logo.png` 和 `images/og-default.jpg`。2026-12-12 已用占位设计补上（`public/logo.png` 深底白字 wordmark、`public/images/og-default.jpg` 长城照片 + 品牌字样），地址不再 404 | `public/` | 分享有预览图、机构结构化数据的 logo 有效，但都是占位 | 用户提供正式品牌 logo（≥512×512）和分享图（1200×630）后替换同名文件 |
| N-06 ⬜ | 商品列表页在商城无在售商品时是空页面 | `pages/product-list/index.vue` | 已加「无分类时不收录」；新商城上架后自动恢复收录 | 上架新商品 |
| N-07 ⏭️ | `/sitemap.xml` 是 307 跳转到 `/sitemap_index.xml` | `nuxt.config.ts` | 影响很小，robots.txt 已直接指向 `/sitemap_index.xml` | Search Console 提交 `/sitemap_index.xml` |
| N-08 ⬜ | 在 Windows 上构建会打进 win32 版的图片处理二进制 | 构建环境 | 产物不能直接部署到 Linux 服务器 | 在 Linux 服务器上构建，或构建后重装 sharp |

---

## 七-3、2026-12-11 ~ 12-12 处理记录与新增问题（R2 切换 + 数据清理第二轮 + 内容第一批 + 价格与评分口径）

**前两节遗留项的状态更新：**

- N-01 ✅ 已处理：`/articles` 列表和详情改成服务端渲染，并切到旅行版布局（用户 12-01 的"先不动"因商城暂停而调整，已向用户说明，改回只需改两处 `definePageMeta.layout`）
- N-03 ✅ 已处理：攻略页只读 `promotion/mall-article`，不再回退读旧的 `promotion/article`；旧的 4 篇会员说明已没有任何入口，也不再进 sitemap
- N-04 🔵 部分处理：后端已改成不存在的行程 / 攻略返回 `data: null`（**需重新部署后端**，部署前页面仍是 500）；公开接口仍未返回 `orderId`
- N-06 ⏭️ 不再适用：商城暂停，`/en/product-list`、`/en/product` 已 noindex、robots disallow、移出 sitemap

**本次已处理：**

- 图片存储切到 Cloudflare R2（后台主配置 id 23，`img.iswink.com`），MySQL 里的图片迁走并清空；行程、攻略、目的地、攻略分类共 64 张图重新存在自家存储（1600 / 800 两档）
- 发现 `img.iswink.com` 开了防盗链：非 iswink.com 的来源页请求图片 403，本地和验收服务器上全是裂图（curl 直接请求是 200，所以之前没发现）→ 站内图片统一带 `referrerpolicy="no-referrer"`（`TripPhoto`、`AppImage` 及页面内的 `<img>`）
- 行程（原"客户案例"）口径改为 Trip Ideas & Sample Itineraries：共用行程卡组件 `TripCard`，卡片有 Sample Itinerary 角标，详情页有示例说明 + 预算口径说明，列表页顶部有同样说明；首页、定制页、全套页的案例区同步替换；去掉了写死的五星和客户署名
- 富文本净化 `composables/useSafeHtml.ts`：行程正文可由会员提交，输出前只放行排版标签；逐字符扫描实现，28 条恶意输入用例 + 超长输入计时通过
- 攻略：`/articles` 列表（分类标签、`?categoryId=`、空态 + noindex）和详情（封面、阅读时长、相关攻略、事实提醒）重做；首页攻略区改读同一批数据
- 价格：站上原有的服务价格是设计稿占位数字且币种显示成美元（`{cur}` 默认是 `$`）→ 陪侍、商务陪同、全套、目的地卡的占位价格全部改成 `Custom quote`；目的地卡改读示例行程的估算预算；预算档位从 `$3,000-6,000 / …` 改为 `Under $1,500 … $6,000+`；全套页预算选项里的中文去掉
- 评分：陪侍页和全套页陪侍师卡片上写死的「★★★★★」去掉；`/full` 数据带去掉"5 万人 / 200+ 认证陪侍 / 98% 满意度"
- 导航：手机菜单在旅行模式下原先链到商品页（错链）→ 按模式切到攻略 / 行程 / 团队；旅行版隐藏购物车和商品搜索；快捷入口改用短标签
- 页脚：去掉指向各平台首页的社交图标和商城入口，换成旅行服务 + 攻略分类；社交链接改为 `NUXT_PUBLIC_SOCIAL_LINKS` 可配置
- 清理无引用的静态假数据：`config/tour-cases.ts`、`config/tour-moments.ts`、`config/tour-staff.ts`、语言包里写死的陪侍师数组（带评分和接单数）
- sitemap：去掉商品和旧文章体系；攻略列表页改为"有已发布攻略才收录"
- `public/llms.txt` 同步新口径，并写明示例行程和估算价格的性质

**新增待处理：**

| 编号 | 问题 | 位置 | 影响 | 修复方向 |
|---|---|---|---|---|
| N-09 🔵 | 后端 6 处改动未部署（均已 `mvn compile` 通过）：①停用攻略返回 null ②不存在的行程/攻略返回 null ③后台编辑行程保存 type/serviceType/days/people/budget ④新增 `create-sample` 接口 ⑤分类树接口 `/tree` 补 `@PermitAll` ⑥`list/top` 每个一级分类的子分类上限 10 → 50 | `ruoyi-vue-pro` 的 `AppArticleMallArticleController`、`AppArticleMallCategoryController`、`AppCaseShareController`、`CaseShareController`、`CaseShareService(Impl)`、`ArticleMallCategoryServiceImpl` | 部署前：停用的草稿知道编号可打开、不存在的编号返回 500、后台改不了这五个字段、后台「新增行程参考」按钮不可用、**导航菜单的 Popular Destinations 只显示前 10 个目的地**（江南水乡、三亚、哈尔滨不显示，共 13 个） | 用户重新部署后端；部署后复跑 `verify_pages.mjs` 应全过，导航应显示 13 个目的地 |
| N-10 ⬜ | 前台星级图标写死五颗星，只是和评分数字并排显示 | `pages/staff/index.vue`、`pages/staff/[id].vue`、`AppTourCompanion.vue` | 现在评分为 0 不显示；一旦有真实评分会出现"五颗星 + 3.8 分"的矛盾 | 有真实评分后改成按分值画星（整星 / 半星） |
| N-11 ⬜ | 公开接口不返回 `orderId`，「Verified Order」标记无法给真实客户分享显示 | 后端 `AppCaseShareRespVO` | 真实客户分享和示例行程目前只能靠 `order_id = 0` 的约定区分 | 后端 page / get 返回 `orderId`（可只返回是否大于 0） |
| N-12 ✅ | 首页顶部大图原是纯色渐变、没有照片。2026-12-12 按用户授权（"非结构流程改动自行决策"）加了两张实景照片（长城、外滩夜景），左侧压暗保证文字清楚；不写 `photo` 自动回到纯渐变 | `AppTourBanner.vue` / `.scss` | 已处理，可一键改回 | 想换图改 `slides[].photo` |
| N-16 ✅ | `public/design-preview/` 里的设计稿预览页会跟着生产构建对外发布（半成品、含占位内容）。2026-12-12 加了仅生产环境生效的跳转规则，开发环境不受影响 | `nuxt.config.ts`（`routeRules`、`robots.disallow`） | 已处理 | — |
| N-13 ⬜ | 站点没有隐私政策、服务条款页面 | 需新增页面 | 收集邮箱和出行需求，面向欧美客户应当有 | 用户提供主体信息和条款，我来落页面并加到页脚 |
| N-14 ⬜ | 内容待负责人确认（两批）：15 篇攻略的事实点与"We checked this guide in December 2026"、20 条行程的预算估算、服务真实价格、陪侍师评分/接单数/年限、宣传口径（Licensed / Escrow / NDA / 7×24 / 筛选轮数 / 低 20–30% / 平均 8 年 / 过敏卡片 / 儿童座椅包车）。**完整清单在 `docs/ops-review-checklist.md`**（用户要求攒着一起确认，不阻塞内容产出） | 数据 + `locales/en.ts` | 确认前这些内容不能当成事实继续扩写；行程和攻略已按"示例 / 估算"口径对外 | 逐项确认；价格和评分确认后按约定格式填回 |
| N-15 ⬜ | 行程库 `promotion_case_share` 的自增 id 已跳到 9002（两批新增的十条用的是显式 id 10–21） | 数据库 | 后台再新增行程会得到 9002 起的编号，和现有编号不连贯，功能不受影响 | 可选：`ALTER TABLE promotion_case_share AUTO_INCREMENT = 22`（生产库 DDL，需用户同意） |
| N-17 🔵 | 目的地类攻略覆盖：第三批补了 9 篇目的地攻略草稿（桂林、上海、重庆、张家界、哈尔滨、云南、丝路、三亚、江南），每个有行程的目的地现在都至少有 1 篇草稿，发布后即与行程页自动互链。仍是缺口：没有 `serviceType = assistant` 的行程；每条行程只有 1 篇对应攻略 | 内容 | 草稿未发布前攻略页是空态、不收录 | 负责人审核开启后自然解决；之后按"每个目的地 2–3 篇"继续补 |

**第二批内容（2026-12-12 晚，用户授权"待确认事项先记录、自行决策"后）：**

- 示例行程 10 → 20 条（id 12–21：西安城市游、西安+华山、重庆、成都美食、张家界+凤凰、上海、哈尔滨冰雪节、云南慢游、桂林亲子、京沪高铁）；全部带 Sample Itinerary 标注，预算均为估算
- 攻略草稿 7 → 15 篇（id 53–60：西安 3 天、长城怎么去、最佳旅行时间、上网与 eSIM、酒店、带孩子游中国、过敏与特殊饮食、摄影），全部停用待审
- 照片 38 → 71 张（自家存储，1600 / 800 两档，逐张核对画面；地点无法确认的候选图不用）
- 首页大图加照片、`logo.png` 和 `images/og-default.jpg` 占位、设计稿预览页不对外发布
- 行程页 ↔ 攻略页按目的地自动互链（`config/destinations.ts` 的 `destinationOfTitle`）；相关行程改为同目的地优先；目的地卡 11 → 13 个
- 待确认事项统一记在 `docs/ops-review-checklist.md`

**第三批内容（2026-12-12 晚，紧接第二批）：**

- 攻略草稿 15 → 24 篇（id 61–69：桂林阳朔 4 天、上海 3 天、重庆 3 天、张家界、哈尔滨冰雪节、云南 8 天、丝路、三亚海南、江南水乡 6 天），全部停用待审；封面复用已上传的照片，没有新增图片
- 导航「Popular Destinations」新增 5 个目的地分类（桂林、张家界、重庆、哈尔滨、上海，共 13 个），并按重要度重排
- 发现后端分类树接口对每个一级分类最多返回 10 个子分类：已部署的后端下导航只显示前 10 个目的地；后端已把上限改到 50（待部署），同时给完整分类树接口补了公开访问
- 待确认事项（第三批攻略的事实点、导航调整）同样记在 `docs/ops-review-checklist.md`

---

## 七-4、2026-12-13 处理记录与新增问题（导航三级菜单修复）

**用户反馈**：导航的分类展示不对——原设计是三级，二级分类下应该展示内容缩略图。

**原因**：下拉右侧的缩略图只读"已发布的攻略"，而 24 篇攻略全部是停用草稿 → 右侧是空的；下拉高度又是按右侧面板量的 → 塌到 150px → 左侧二级分类只露出 3 个（北京、西安、成都）。

**已处理：**

- 导航恢复三级结构：右侧内容缩略图 = 该二级分类下**已发布的攻略**（排前面）+ 不满 5 张用**同分类的示例行程**补位；行程卡带 `Sample Itinerary` 小字标注，链到行程详情。归属规则在 `config/destinations.ts` 的 `tripsForCategory`（目的地按行程标题里的地名，主题分类按出行场景 / 定制类型，`themeTripRules` 按分类英文名匹配）
- 下拉高度改成取"左侧二级分类列表"和"右侧面板"里较高的那个，列表不再被截断；二级分类行间距 26px → 16px（10 多个目的地时下拉不至于比右侧高出一大截）
- 分类下一条内容都没有时，右侧显示"Guides for this topic are still being written."，并且不显示「View All」（不把客户带到空页面）
- 菜单里的图片只给当前展开的分类渲染，其余分类用等高占位框：打开一次菜单只下载 3–5 张图，不是几十张
- 手机菜单恢复成带缩略图的三级内容（一级 → 二级手风琴 → 缩略图 + 标题的条目）
- 行程库请求全站共用一份（`composables/useTripApi.ts` 的 `useAllTrips`）：原来首页、定制页、行程页等每个组件各自请求行程列表，现在一次渲染只请求一次，页面数据里也不再带行程正文
- 顺带修掉三处：①导航漏了一行 `import`（lint 查不出，页面直接 500）②页脚和行程详情页在 `computed` 里调用翻译函数的隐患（数据晚到时报错）③定制页首屏原稿写死的 `4.9 Rating`（没有任何评价数据支撑）去掉，记入清单 E-17

**验证**：生产构建通过；`menu_ssr_check.mjs` 在 9 个页面上 191 项全过（四个下拉面板、10 个目的地、43 张行程缩略图及标注、图片带防盗链标记、7 个空分类提示、View All 数量）；`verify_pages.mjs` 464 过 / 2 失败（仍是 N-04 那两个，等后端部署）；`selling_points_check.mjs` 全过；桌面端三个菜单和手机端菜单在浏览器里实看过。

**新增问题：**

| 编号 | 问题 | 位置 | 影响 | 修复方向 |
|---|---|---|---|---|
| N-18 ⬜ | 导航里 7 个二级分类没有任何内容：摄影路线、户外探险、养生度假、Before You Go、Transport and Hotels、Local Culture、FAQs | 内容 | 这些分类在导航里只显示"攻略整理中"的提示；其中 4 个已有停用草稿（摄影 60、行前 46/48/55/56、交通住宿 47/57、当地文化 52），发布后自动补上；户外 / 养生 / FAQs 连草稿都没有；Chengdu 分类也没有攻略草稿 | 负责人发布已有草稿；另外三个分类由负责人定"补写"还是"下线"（清单 F-8） |
| N-19 ⬜ | 原有代码里也有"在 `computed` 里调用 `$t`"的写法：`pages/staff/[id].vue` 的 `serviceItems`、`pages/user/preorder/[id].vue`、`pages/user/travel-order/[id].vue`、`pages/share/travel-order/[id].vue` 的状态映射 | 这些页面 | 现在不触发（数据在服务端取好）；一旦这些数据改成客户端晚到，或在开发模式（默认关 SSR）下打开，就会报 `Must be called at the top of a setup function` 并进 500 错误页 | 顺手改成 setup 阶段预计算文案；扫描脚本 `%TEMP%\wl-scripts\computed_tx_scan.mjs` |
| N-20 ⬜ | 项目没有类型检查（没装 vue-tsc / typescript），eslint 对 TS 文件不查未定义变量；全量 `npx eslint .` 还有 1100 多条历史遗留报错 | 工程环境 | 漏写 `import`、拼错函数名只能在页面上发现（12-13 就漏过一次） | 改动后跑 `%TEMP%\wl-scripts\undef_check.mjs`；是否引入类型检查由负责人定 |

---

## 七-5、2026-12-14 处理记录与新增问题（品牌标识重新设计 + 确认后端已部署）

**前几节遗留项的状态更新：**

- N-05 ✅ 已处理：`logo.png` 和分享图不再是占位设计，2026-12-14 换成了正式的品牌标识
- N-09 ✅ 已部署：后端重新部署后实测 ①停用的攻略对外返回 null、②不存在的行程 / 攻略返回 null（页面 404 不再 500）、⑤分类树接口游客可访问、⑥每个一级分类的子分类上限已放开；③④是后台接口，没有实测。部署后分类树的 Redis 缓存还是旧的 10 个目的地，按精确键名清掉 `articlemall_category_list_top:1:6` 后导航显示 13 个
- N-04 ✅ 随后端部署解决：`/en/case/99999`、`/en/articles/99999` 现在是 404

**用户反馈**："现在的 logo 跟业务站不搭，帮我重新设计个。"

**现状**：导航栏和登录页用的是模板自带的 `assets/icons/shop.svg`（文件标题就是 iswink，粉紫渐变的彩色图形，像社交 App）；它还被当成"商店图标"用在首页 4 个区块、陪侍页、购物车等十来个位置；`favicon.ico` 是老商城的图标。

**已处理：**

- 新标识 = 字标 + 小图标。字标 `iswink`：站点自己的字体 MiSans Latin（字重 520）转成轮廓，两个 i 的点换成放大的金色正圆（#A16207）。小图标：深色圆角块（#24201C）+ 白色 i + 金色圆点，用在浏览器标签页和手机主屏
- 新组件 `components/BrandLogo.vue`（内联 SVG，`tone="ink" | "ivory"` 两种底色），不依赖页面字体加载。导航栏（`AppHeader.vue`，电脑 / 手机 / 大屏三种尺寸）和登录页换成它
- `assets/icons/shop.svg` 换成普通的店铺线条图标（Lucide store，ISC 许可，跟随文字颜色），其余引用 `icon:shop` 的地方不再出现旧标志；旧标志留档在 `docs/design/logo/old-iswink-logo.svg`
- 图标成品：`public/favicon.ico`（16 / 32 / 48）、`favicon-32x32.png`、`favicon-16x16.png`、`apple-touch-icon.png`（180）、`brand/mark.svg`、`brand/mark-512.png`（社交头像用）；`logo.png`（白底字标，给搜索引擎的组织信息用）、`logo.svg`（矢量原稿）；`nuxt.config.ts` 的 `app.head.link` 显式声明了这些图标
- 分享图 `public/images/og-default.jpg` 重做：长城照片 + 左侧压暗 + 字标 + "Private China trips, planned around you"
- 设计稿和生成脚本在 `docs/design/logo/`：`proposal.png`（各处效果图、新旧对比、3 个备选：isWink / 更粗字重 / 路线 w 图形）、三份 SVG 原稿、`tools/`（从字体生成轮廓和各尺寸成品，需要 fontkit 和 sharp）
- 筛选过程：圆环 + 圆点、圆环 + 圆珠、月洞门三类图形方案在 16px 下认不出或像"录制按钮 / 加载圈"，已淘汰

**验证**：生产构建通过；`verify_pages.mjs` 462 项全过（原来失败的 2 项随后端部署解决）；`menu_ssr_check.mjs` 170 项全过（13 个目的地、46 张行程缩略图）；页面 HTML 里有图标声明、字标 SVG、新的分享图地址，旧标志的渐变色在页面里已找不到；桌面端、手机端、大屏、登录页、首页卡片在浏览器里实看过。

**新增问题：**

| 编号 | 问题 | 位置 | 影响 | 修复方向 |
|---|---|---|---|---|
| N-21 ⬜ | 登录页左半边是模板自带的粉紫色卡通插画（宇航员），和新标识、和站点的黑金冷灰不是一个调子 | `pages/login/index.vue` 的 `BannerBg` | 目前唯一还带旧色调的页面 | 待负责人定：换成旅行照片（清单 F-9） |
| N-22 ⬜ | `@nuxt/icon` 的本地图标集在开发模式下有服务端缓存：改了 `assets/icons/*.svg` 后页面还是旧图 | 开发环境 | 改图标后要重启 dev server 才能看到 | 已知行为，改图标后重启 |

---

## 七-6、2026-12-15 处理记录（品牌标识改成"线路 w"图形）

**用户反馈**：更倾向于备选里"线路 w"的感觉；问把现有 logo 的配色调整一下会不会更好；不太喜欢 iswink 全部展示，显得很突兀。

**已处理：**

- 标识改为"线路 w"图形：一条圆头路线画出字母 w，终点一颗金色圆点（`components/BrandLogo.vue` 重写，内联 SVG）
- 导航栏（电脑 / 手机 / 大屏）和登录页只放图形，不再出现整词字标；`AppHeader.scss` 里图形高 28px（≥ 1441px 时 32px）
- 配色出四种，在导航栏实际大小下逐个截图比较：墨线渐变到金 + 亮金点（默认）、墨线 + 金点、全金、旧标志的橙粉紫调柔和。结论：28px 下复杂渐变看不出来，起作用的是线和点的对比；默认选"线尾变金"是因为比纯墨线多一点层次、深色底上最好看。四种都保留在组件的 `variant` 里
- 名字 iswink 不进导航栏；带小号名字的完整标识只用在分享图（左下角）和给搜索引擎的 `logo.png` 上
- 重新出了全部成品：`favicon.ico`（16 / 32 / 48）、`favicon-16x16.png`、`favicon-32x32.png`、`apple-touch-icon.png`、`brand/mark.svg`、`brand/mark-512.png`、`brand/route-w.svg`、`brand/route-w-ivory.svg`、`logo.svg`、`logo.png`、`images/og-default.jpg`
- 生成脚本更新：`docs/design/logo/tools/build.mjs`（图形、图标、带名字的 logo）、`proof.mjs`（分享图）；对比稿 `docs/design/logo/proposal.png` 重做

**验证**：生产构建通过；`logo_check.mjs`（4 个页面的图形标记、图标声明、9 个成品文件逐字节比对）全过；`verify_pages.mjs` 462 项全过；`menu_ssr_check.mjs`、`selling_points_check.mjs` 全过；电脑端、手机端、登录页在正式构建上截图核对。

**待确认：** 配色定哪一种；导航栏里要不要带小号名字（清单 F-4）。

**同日第三版：图形改成"手写的线路 w"**

用户反馈："w 的形态太工整了，现在是旅游主题，表现形式应该突出自由，或者带行走的元素。"

- 形态：5 个关键点连成一条平滑曲线，整体前倾 6°；沿中心线生成有粗细的笔画（向下粗、向上细、弯处更细、首尾收尖），得到一条约 1700 字符的闭合轮廓路径，嵌在 `BrandLogo.vue` 的 `ROUTE` 常量里。生成逻辑在 `docs/design/logo/tools/mark.mjs` 和 `stroke.mjs`
- 比较过但没采用的：同样弧线的等粗版（还是工整）、展翅、起伏行走、洒脱长弧；"行走的元素"试过断成两步、前半段虚线、起笔回钩、起点略淡，缩到导航栏大小要么看不出、要么显得破。`fade`（起点略淡）留成组件的可选开关，默认不开
- 尺寸：手写图形带笔锋、看着比同尺寸的几何图形轻，导航栏里从 28px 调到 36px（≥ 1441px 时 40px），登录页 40px
- 重新出了全部成品（小图标、分享图、带名字的 logo、矢量原稿）；对比稿 `docs/design/logo/proposal.png` 重做（新形态、试过的形态、行走的元素、配色、成品）
- 生成脚本签名变化：`markInner(variant, { dark, fade })`——第二位的参数从布尔值改成了对象，调用处要同步

**同日稍后：配色换成"旧标志配色（调柔和）"试看**（用户："用旧标志配色（调柔和）这个替换到页面，我看看效果"）：全站默认值 `mark.mjs` 的 `DEFAULT_VARIANT` 改成 `legacy`，组件、小图标、分享图、带名字的 logo 一起重新生成。这是试看状态，没有定稿；`logo_check.mjs` 第三个参数传期望的配色名（现在传 `legacy`）。

**2026-12-16：色系定为旧标志的橙、粉、紫，出三版更柔和的配色**（用户："这个 logo 就用这个色系，再调整下柔和，出三板给我看看"）

- 配色表整理成单一来源：`docs/design/logo/tools/mark.mjs` 的 `PALETTES`（每种配色分浅色底 `light` / 深色底 `dark`，带一句中文说明）；`emit.mjs` 把它原样写进 `BrandLogo.vue`，组件改成按色标循环渲染，不再为每种配色写一段模板
- 新增三版：板 1「杏橙 · 珊瑚 · 薰衣草」`legacy-apricot`、板 2「陶土 · 藕粉 · 灰紫」`legacy-terracotta`、板 3「晚霞」`legacy-dusk`；12-15 的那一档改名为 `legacy` 留作对照。全站默认值 `DEFAULT_VARIANT` 先设成板 3
- 新增预览开关：运行时配置 `NUXT_PUBLIC_LOGO_VARIANT`（`nuxt.config.ts` 的 `runtimeConfig.public.logoVariant`，默认空），同一份构建在不同端口指定不同配色即可对比；不在名单里或没配置时用默认值。它只影响页面上的图形，浏览器图标和分享图是构建时按默认配色生成的
- 对比稿 `docs/design/logo/proposal.png` 重做（三板，每板都有电脑端和手机端的页面截图）

**验证**：生产构建通过；`logo_check.mjs` 全过（4 个页面上的图形标记、图标声明、9 个成品文件逐字节比对）；`verify_pages.mjs` 462 项全过；`menu_ssr_check.mjs`、`selling_points_check.mjs` 全过；电脑端、手机端、登录页在正式构建上截图核对。中途后端（10.10.10.37）有一段时间连不上（导航菜单加载不出来、详情页 500），恢复后才做的全站检查——那段时间的现象和这次改动无关。

## 七-7、2026-12-16 处理记录（标识配色选定板 2，logo 收拢成一个组件；配色同日改回，见七-8）

**用户反馈**："用第二板，板 2 陶土 · 藕粉 · 灰紫。这个 logo 的代码，你要抽成组件，其它地方都是依赖使用，后续有调整就只用调整这个组件就可以。"

**已处理：**

- 配色选定板 2「陶土 · 藕粉 · 灰紫」（`#D98E62` → `#C97F93` → `#7B6DB3`，终点圆点 `#6E60A6`）：页面上的图形、浏览器图标、分享图、给搜索引擎的 logo 全部换成这一套。板 1、板 3 留作备选
- logo 收拢到 `components/BrandLogo/` 一个目录，其它地方都只引用它：
  - `index.vue`：组件本体，显示尺寸由它自己定（导航栏 36px、屏幕宽 1441px 起 40px；`size="lg"` 是 40px，登录页用）。原来写在 `AppHeader.scss`、`pages/login/index.scss` 里的图形高度删掉了，导航栏和登录页只写 `<BrandLogo />` / `<BrandLogo size="lg" />`
  - `brand-mark.json`：配色表和默认配色（纯数据，每套配色带一句中文说明）
  - `shape.mjs`：图形的形状。原来只在临时目录里的笔画生成代码搬进了仓库，由 5 个关键点算出轮廓、外框和终点圆点；算出来的路径和搬家前页面上的逐字符相同
- 成品改成在仓库里生成：新增 `scripts/build-brand-assets.mjs`，按组件目录里的同一份数据生成 `favicon.ico`、`favicon-16x16.png`、`favicon-32x32.png`、`apple-touch-icon.png`、`logo.svg`、`logo.png`、`images/og-default.jpg`、`brand/mark.svg`、`brand/mark-512.png`。命令是 `pnpm brand`，每条构建命令（`build`、`build:local/dev/prod`、`generate`）开头自动跑一次，内容没变的文件不重写。写错了会在这一步直接报错（比如默认配色的名字不在配色表里）。在这之前要靠临时目录里的脚本手工生成，再拷回仓库
- `sharp` 加为开发依赖（`0.34.5`，锁文件里本来就有这一版，是 `@nuxt/image` 的可选依赖）。分享图的底图和文字轮廓作为素材放进 `assets/brand/`（`og-background.jpg`、`text-outlines.json`）
- 清理掉的重复和过时文件：生成出来的旧组件 `components/BrandLogo.vue`；`public/brand/route-w.svg`、`route-w-ivory.svg`（三板在浅色、深色底上颜色相同，是重复文件）；`docs/design/logo/` 下手工拷的成品副本（`route-w*.svg`、`iswink-mark.svg`、`iswink-lockup.svg`、`og-default.jpg`）
- 配色表精简：墨金系三种（`ink-to-gold` / `ink-gold` / `gold`）和 12-15 第一档橙粉紫（`legacy`）没有选用，从表里拿掉（色值见七-6）。名字去掉 `legacy-` 前缀：`terracotta`（板 2，在用）、`apricot`（板 1）、`dusk`（板 3）
- 组件上没用到的 `onDark`、`fade` 两个开关删掉（三板的浅色、深色配色相同；"起点略淡"没开过）。预览开关 `NUXT_PUBLIC_LOGO_VARIANT` 保留，只影响页面上的图形

**和搬家前的差别**：图形、颜色、尺寸都没变。成品图标有两处 0.01 个单位的取整差（渐变右端 106.94 → 106.93、图形在圆角块里的上下位置 24.76 → 24.75，约 0.05 像素），肉眼看不出——旧流程里页面组件和静态成品各算了一次，现在统一成一个值。带名字的 logo 在同一取整下和旧文件逐字节相同。

**验证**：生产构建通过（`pnpm build:prod`；开头的成品生成步骤显示 9 个成品都是最新的）。`logo_check.mjs` 全过：首页、定制页、案例详情、登录页 4 个页面上的图形是 `terracotta`、路径 1708 字符、没有页面级的尺寸类；图标声明齐全；9 个成品文件和 `public/` 下的逐字节相同；两个矢量文件用的是板 2 的色值。`verify_pages.mjs` 462 项全过、0 失败；`menu_ssr_check.mjs` 全过。在内置浏览器里量了实际显示：导航栏在 1280 / 1024 / 390 宽时是 47 × 36px，1440 宽时 36px、1441 宽起 52 × 40px；登录页 52 × 40px；三个色标和圆点色都是板 2 的值；标识在链接里垂直居中。改动的文件 eslint 全过，`undef_check.mjs` 没有未定义变量。

**待确认：** 手写的 w 这个形态是否定稿；导航栏里要不要在图形旁边带小号 iswink（清单 F-4）。

## 七-8、2026-12-16 处理记录（配色改回"墨线渐变到金 + 亮金圆点"）

**用户反馈**："改成第一版的 墨线渐变到金+亮金点"

**已处理：**

- 我的理解：只换颜色，图形不变（手写的线路 w）。如果"第一版"还包括换回更早的图形，需要用户再说
- 只改了 `components/BrandLogo/brand-mark.json`：加回 `ink-to-gold` 并设为默认（浅色底：墨 `#191919` → 0.6 处仍是墨 → 金 `#A16207`，圆点亮金 `#D3A03A`；深色底：浅色线 `#FBF9F6` → `#C48A1A`，圆点同）。橙粉紫三板留作备选
- 这套配色在深色底上墨线要换成浅色线，而七-7 收拢时我把"浅色底 / 深色底"的区分删掉了，这次加回来：
  - 配色表支持两种写法：深浅底相同的只写 `stops` + `dot`；不同的分 `light`、`dark` 两份写，缺一份或颜色写得不对会在成品生成这一步报错停下（试过，退出码 1）
  - 组件加回 `onDark` 开关（`<BrandLogo on-dark />`）。目前没有页面用到——导航栏和登录页都是浅色底
  - 成品脚本：浏览器图标、分享图用深色底那组；带名字的 logo 用浅色底那组；多出一份深色底用的图形文件 `public/brand/mark-on-dark.svg`
- 成品全部重新生成（10 个文件）。七-7 里"删掉深色底开关"的记录以这一节为准

**验证**：生产构建通过（`pnpm build:prod`；开头的成品生成步骤显示 10 个成品都是最新的）。`logo_check.mjs` 65 项全过：首页、定制页、案例详情、登录页 4 个页面上的图形是 `ink-to-gold`、路径 1708 字符；10 个成品文件和 `public/` 下的逐字节相同；`brand/mark.svg`、`logo.svg` 用的是浅色底那组颜色（`#191919` → `#A16207`，圆点 `#D3A03A`），`brand/mark-on-dark.svg` 用的是深色底那组（`#FBF9F6` → `#C48A1A`）。`verify_pages.mjs` 462 项全过、0 失败；`menu_ssr_check.mjs` 全过。在内置浏览器里量了实际显示：首页导航栏 47 × 36px，登录页 52 × 40px，色标都是 `#191919` / `#191919` / `#A16207`、圆点 `#D3A03A`，并截图确认。改动的文件 eslint 全过。构建完成后只补改了 `index.vue` 头部的一句沿革注释（仅注释，不影响产物）。

**待确认：** 同七-7（清单 F-4）。（"第一版"是否只指配色，用户随后截图答复了：图形也要换回，见七-9。）

## 七-9、2026-12-16 处理记录（图形换回「线路 w」）

**用户反馈**：发来 12-15 对比稿的截图，圈出"默认：墨线渐变到金 + 亮金点"那一行的导航栏："我说的是这个版本"。

**已处理：**

- 找回原始画法：那一版的组件没有提交过 git。读会话记录的接口报错，改从 ZCode 留下的工具修改记录里找（`artifacts` 目录里 `components/BrandLogo.vue` 的历次修改内容），取最后一次（2026-12-15 15:31）的完整源码，逐项核对，不是凭印象重画
- 图形数据：折线 `M13 30L31 72L50 47L69 72L86 30`，`stroke-width 14`，圆头、圆角；圆点 `cx 86 cy 30 r 13`；外框 `6 17 93 62`；渐变沿着折线铺开（objectBoundingBox，0 → 0.6 → 1）：墨 `#191919` → 金 `#A16207`，圆点亮金 `#D3A03A`；深色底上浅色线 `#FBF9F6` → `#C48A1A`。七-8 里补回的 `ink-to-gold` 配色和这组值一致
- 大小恢复成那一版的：导航栏 28px（屏幕宽 1441px 起 32px），登录页 40px（手写版是 36px / 40px）
- 图形和配色一样做成可切换的：
  - `shape.mjs` 导出两种图形 `SHAPES`：`route`（线路 w，在用）、`handwritten`（手写的 w，备选，路径和之前逐字符相同）。每种给出 `viewBox`、`gradient`（渐变范围和单位）、`dot`，以及线本身——`stroke`（描边的折线）或 `fill`（填色的轮廓）
  - `brand-mark.json` 新增 `defaultShape`
  - `index.vue` 按 `defaultShape` 渲染，类名多了 `brand-logo--shape-<图形名>`；尺寸按图形分（写在组件自己的样式里）
  - 新增预览开关 `NUXT_PUBLIC_LOGO_SHAPE`（`nuxt.config.ts` 的 `runtimeConfig.public.logoShape`），和 `NUXT_PUBLIC_LOGO_VARIANT` 并列，只影响页面上的图形
  - 成品脚本按同一种数据结构出图；图形名不在形状表里会报错停下（试过，退出码 1）
- 成品全部重新生成（10 个文件）

**验证**：生产构建通过（`pnpm build:prod`）。`logo_check.mjs` 改成直接拿组件目录里的数据当标准（图形、配色、渐变都从 `shape.mjs` 和 `brand-mark.json` 读，以后换图形、换配色不用再改检查脚本），83 项全过：4 个页面上的图形是 `route` + `ink-to-gold`，外框 `6 17 93 62`，折线、线宽 14、圆头圆角、圆点半径 13、渐变 0 → 0.6 → 1 都和形状定义一致；10 个成品文件和 `public/` 下的逐字节相同；三个矢量文件的颜色和形状正确。用运行时开关在 3101 端口切到手写图形，页面检查 76 项全过（切换可用；静态文件按默认图形生成，不在比对范围），验证完已停掉。`verify_pages.mjs` 462 项全过、0 失败；`menu_ssr_check.mjs` 全过。在内置浏览器里量了实际显示：导航栏 1280 / 1440 / 390 宽时 42 × 28px，1441 宽起 48 × 32px；登录页 60 × 40px；页面里的折线、线宽、圆点、色标和 12-15 的原始组件逐项相同，并截图确认。改动的文件 eslint 全过。附：服务端渲染把 `viewBox` 写成小写 `viewbox`，浏览器解析 SVG 时会自动还原，检查脚本按不区分大小写比对。

**待确认：** 导航栏里要不要在图形旁边带小号 iswink（清单 F-4）。

## 七-10、2026-12-16 处理记录（导航栏图形缩小 12.5%，浏览器标签页图标改成透明底）

**用户反馈**："1. 导航栏里的太大了，需要调整小一点，缩放 10~15%，看看效果。2. favicon.ico 背景需要是透明的"

**已处理：**

- 导航栏图形：线路 w 从 28px 改成 24.5px（缩小 12.5%，取 10~15% 的中间值），屏幕宽 1441px 起从 32px 改成 28px；手写 w 同比例改成 31.5px / 35px；登录页没动。只改了 `components/BrandLogo/index.vue` 底部的样式
- 对比图 `docs/design/logo/nav-size.png`：页面实际截图，原来的大小和 −10% / −12.5% / −15% 三档，各带 2.5 倍放大；另有宽屏和手机端"原来 vs 现在"两行。做法是在页面里临时注入样式改高度后截图，不改代码
- 标签页图标透明底：
  - `favicon.ico`（16 / 32 / 48）、`favicon-16x16.png`、`favicon-32x32.png` 去掉深色圆角块，只留图形；图形在画布里从占宽 66% 放大到 86%；用浅色底那组颜色。三个尺寸的角上像素都是透明的（alpha 0）
  - 透明底在深色主题的标签栏上墨线几乎看不见，所以新增矢量版 `public/favicon.svg`：里面带一条 `@media (prefers-color-scheme: dark)` 规则，深色主题下线换成 `#FBF9F6` → `#C48A1A` 的渐变。`nuxt.config.ts` 的 `app.head.link` 加了一行声明，放在 ICO、PNG 之后（Chrome / Edge / Firefox 优先用矢量版，其余浏览器继续用 ICO / PNG）
  - `apple-touch-icon.png`（手机主屏图标）没动，仍是深色圆角块 + 图形：iOS 不支持透明底，透明处会变成黑色
- 成品脚本：图标和图形的拼装拆成了几个小函数（渐变定义、线、圆点、透明画布），其余成品的输出没有变化（重跑后只有图标文件被重写）

**验证**：生产构建通过（`pnpm build:prod`）。`logo_check.mjs` 85 项全过（比上一轮多了 `/favicon.svg` 的逐字节比对；页面上的图形标记、其余成品文件都不变）；`verify_pages.mjs` 462 项全过、0 失败；`menu_ssr_check.mjs` 全过。页面头部声明的图标顺序：ICO、PNG 32、PNG 16、SVG、apple-touch-icon。在内置浏览器里量了实际显示：导航栏 1280 宽时 36.75 × 24.5px，1441 宽起 28px，登录页 40px。透明底：ICO 的 16 / 32 / 48 三档和两个 PNG，角上像素 alpha 都是 0。自适应矢量图标：在内置浏览器（当时是深色主题）里读到的实际取值是深色那组渐变（`stroke: url(#brand-dark)`），又用画布分别导出了浅色、深色两种主题下的渲染结果，和 ICO 放在一起拼成 `docs/design/logo/favicon-proof.png`——浅色标签栏上 SVG 和 ICO 一个样子，深色标签栏上 ICO 只剩金色的线尾和圆点、SVG 换成浅色线看得清。对比图 `docs/design/logo/nav-size.png` 是在页面上临时注入样式改高度后截的，没有改代码。改动的文件 eslint 全过。附：内置浏览器的截图区域有限，一次截太宽或太高会横向重复或裁切，验证图里的 SVG 改用"页面里画到画布上再导出"的办法，不依赖截图。

**待确认：** 已在同日稍后由用户定下来，见七-11。

## 七-11、2026-12-16 处理记录（标识定稿）

**用户反馈**："1. 缩小的幅度 调整到 −17.5%；2. 手机主屏图标也去掉深色底，iOS 上效果尽量保持一致；3.「线路 w」+ 墨线渐变到金 就此定稿；4. 导航栏不要带小号 iswink"

**已处理：**

- 导航栏图形：线路 w 从 24.5px 改成 23.1px（屏幕宽 1441px 起 26.4px），即原来的 28 / 32px 缩小 17.5%；手写 w 同比例（29.7px / 33px）；登录页没动
- 手机主屏图标：`apple-touch-icon.png` 去掉深色圆角块，改成和标签页图标同一个图形、同样占宽 86%，垫一整块纯白的不透明底（180 × 180，没有一个透明像素）。iOS 不支持透明底（透明处会变黑）、圆角由系统裁，所以不做透明和预制圆角。按 iOS 的圆角蒙版模拟过，深色、浅色壁纸上都是白底 + 墨线变金 + 亮金圆点
- 站点没有网页应用清单文件（manifest），不会在别处用到带深色底的图标；`public/brand/mark-512.png`（可直接取用的 512px 深色圆角图标）没动
- 定稿：图形、配色、"导航栏不带小号 iswink" 按用户答复记为定稿（清单 F-4 结项，G-27 记录）。备选的手写 w 和橙粉紫三板留在组件里，没有删
- 对比图 `docs/design/logo/nav-size.png` 补上 −17.5% 一档，宽屏和手机端的"现在"换成新尺寸

**验证**：生产构建通过（`pnpm build:prod`）。`logo_check.mjs` 85 项全过；`verify_pages.mjs` 462 项全过、0 失败；`menu_ssr_check.mjs` 全过。在内置浏览器里重新加载页面后量了实际显示（不带任何临时样式）：导航栏 1280 宽和手机端 390 宽时 34.64 × 23.1px，1600 宽时 39.58 × 26.4px，登录页 60 × 40px；导航栏图形旁边没有小号名字。主屏图标：180 × 180，没有一个透明像素（最低 alpha 255），角上是纯白；按 iOS 的圆角蒙版合成后在深色、浅色壁纸上都是白底 + 墨线变金 + 亮金圆点。对比图 `docs/design/logo/nav-size.png` 已更新成五档（补上 −17.5%，宽屏和手机端的"现在"是新尺寸）。改动的文件 eslint 全过。

**待确认：** 无。

---

## 七-12、2026-12-21 处理记录（iswink 前台改版后的规范复核）

**背景**：2026-12-16 ~ 12-21 前台由 GPT（Codex）整体改版为 iswink 视觉系统 v1.0，视觉规范、`docs/design/iswink/IMPLEMENTATION.md` 和 `docs/release/` 由它写好。本次只复核旧规范和本清单与现状的出入，没有改业务代码。

**已处理（规范文档）**：

- `docs/RESPONSIVE.md`：双组件、`v-if` 分支两种写法已随改版移除，改为“单一 SSR 结构 + CSS”；设备判断的来源按 `plugins/device.server.ts` 更新；检查宽度和脚本对齐验收文档
- `docs/CODE_STYLE.md`：补 `components/iw/` 的 `Iw` 前缀组件、`.iw-*` 公共类、`--iw-*` 主题变量、字体和栅格的现状；删掉 `#ff6900`、MiSans、`.site-container` 等旧说法
- `docs/I18N_GUIDELINES.md`：语言包结构（`en.ts` 加 `en-errors` / `en-journeys` / `en-planning` / `en-policies`）、单语现状、`$t` 不能进回调和晚到 computed 等调用限制
- `docs/A11Y_GUIDELINES.md`、`docs/API_GUIDELINES.md`：换成 `IwDialog`、`IwLoadState`、`IwRecords`、`IwNotice`、`useSiteFeedback`、`inlineErrors` 的现状，去掉旧首页组件的示例
- `docs/SEO_GEO_GUIDELINES.md`：noindex 与 sitemap 的同步点、礼物站时期的示例、附录参数表和页面速查表
- `docs/design/iswink/IMPLEMENTATION.md`：任务单里两处被误改的字（“验收正”“写常请求”）改回

**旧条目的状态**：C-01、C-02、C-03、C-08、C-05、C-06、R-02、R-03 随改版失效，P-02 首页已处理，R-04 已在规范里写明，见各条目。C-07、P-01、P-03、S-05、S-07 仍在。

**新增待处理**：

- ⬜ 旧首页组件 `pages/index/components/` 下的 `AppExclusive`、`AppSwiper`、`AppFeature`、`AppSpecial`，以及 `components/AppImage`、`components/AppCountDown`、`pages/index/index.scss`：改版后已没有页面引用（grep 结果），文件还在仓库里，待确认后删除
- ⬜ `layouts/default.vue`、`layouts/empty.vue` 没有页面使用；`default.vue` 里仍是商城版 `<AppHeader />`
- ⬜ `nuxt.config.ts` 里站点图标的注释还写着「线路 w」和 `components/BrandLogo/`，实际成品由 `scripts/build-brand-assets.mjs` 按 `assets/brand/iswink/` 生成
- ⬜ `CLAUDE.md` 的提交格式写的是 `wl-<number> <description>`，2026-12-16 以来的提交都是英文一句话，规则和实际不一致，待负责人定一个

**验证**：只做了静态核对（读文件、grep、按 `tokens.css` 计算对比度），没有跑构建和浏览器回归；页面本身的验收记录见 `docs/release/FLOW-QA.md` 等专项记录。

**待确认：** 上面“新增待处理”的四项要不要处理、由谁处理。

---

## 七、问题登记规范

后续开发中发现的新问题，按以下格式追加到对应分类：

```markdown
### [编号] 简短标题 状态
- **位置**：`文件路径:行号`
- **现状**：当前代码怎么写的
- **影响**：为什么是个问题（SEO/可维护性/性能）
- **规范引用**：`SEO_GEO_GUIDELINES.md` §X.X 或 `CLAUDE.md`
- **修复方向**：怎么改
```

编号规则：`S-XX`（SEO）/ `C-XX`（代码规范）/ `P-XX`（性能）/ `I-XX`（i18n）/ `R-XX`（响应式）/ `F-XX`（功能完整性，业务闭环相关）。
