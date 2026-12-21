# i18n 国际化文案规范

> **强制等级**：**MUST**。所有用户可见文案必须走 i18n，禁止硬编码。
> **触发场景**：写任何展示给用户的文字（按钮、标题、提示、占位符、错误信息等）。
> **总纲入口**：本规范是 `CLAUDE.md` 约束 4 的详细展开。
> **SEO 关联**：直接关系到 GEO 多语言目标（`docs/SEO_GEO_GUIDELINES.md` §5）。
> **语言现状**　站点只开放英文路由。按 2026-12-21 的决定，页头和登录页始终保留[地球图标](../components/LanguageSelect.vue)，只列 Nuxt i18n 实际启用的语言。点当前语言收起菜单并保留原地址、筛选和锚点。启用其他语种后通过 `useSwitchLocalePath` 切换。中文站开关见 `nuxt.config.ts` 的 i18n 注释。

---

## 1. 核心原则

- **MUST**：所有**用户可见文案**必须通过 `$t('key')` 或 `t('key')` 调用 i18n，禁止硬编码。
- **MUST**：新增文案 key 必须加到英文语言包（`locales/en.ts` 或它引用的 `en-*.ts`）。
- **MUST**：`aria-label`、`alt`、`placeholder` 和错误提示这些会读给用户的字符串同样走 i18n。
- **MUST**：接口返回并直接展示给客户的提示（校验 message、错误码文案）必须是英文。这是对后端的同样要求。
- **MUST**：SEO 文案（title/description/keywords）通过 `seoConfig.customRoutes` 的 i18n key 配置，走 `useSEO`。

### 正反例
```vue
<!-- ✅ 正确 -->
<button>{{ $t('cart.buyNow') }}</button>
<el-input :placeholder="$t('form.enterEmail')" />
<ElMessage.info(t('footer.subscribed'))

<!-- ❌ 错误（硬编码） -->
<button>Buy Now</button>
<el-input placeholder="Enter email address" />
<ElMessage.info('订阅成功')
```

---

## 2. 文件结构

```
locales/
├─ i18n.config.ts   # i18n 配置（legacy: false），只加载 en
├─ en.ts            # 英文主语言包，按命名空间分块（iw、tour、travel、seo、footer、offers、share …）
├─ en-errors.ts     # 错误与恢复页文案，在 en.ts 里挂为 pageError
├─ en-journeys.ts   # 行程相关文案，在 en.ts 里挂为 journeys
├─ en-planning.ts   # 行前指南，在 en.ts 里挂为 planning
├─ en-policies.ts   # 隐私与条款正文，在 en.ts 里挂为 policies
├─ zh.ts            # 中文（保留，未加载）
└─ ar.ts / de.ts …  # 其余 13 种语言（未启用）
```

- **现状**：`nuxt.config.ts` 只启用 `en`。`zh.ts` 留给以后的中文站，不要求跟着补；其余语言文件未启用（见 ISSUES I-01）。
- **MUST**：新增 key 至少加到英文语言包。iswink 前台的新文案集中在 `iw` 命名空间；一个主题的文案成段时另起 `en-<主题>.ts`，并在 `en.ts` 顶部挂成一个命名空间。
- **MUST**：语言包是对象字面量，同一段里重复的 key 会被后者静默覆盖。加 key 前先确认同一段没有同名项，并核对缩进层级——嵌套错位时页面会原样显示 key。
- **MUST**：改动文案后在浏览器里抽查，`$t(key)` 不能原样返回 key。

---

## 3. 文案 key 命名规范（重要，纠正现状混乱）

> ⚠️ **现状问题**：`en.ts` 的早期 key 命名**极不统一**，存在 4 种风格混用：
> - 驼峰：`login`、`home`
> - 带空格：`'All Order'`、`'Buy Now'`
> - **中文 key**：`'秒杀'`、`'砍价'`、`'立即购买'`（严重问题）
> - kebab-case：`'password-required'`

### 新增 key 的规范（MUST）
- **MUST**：新 key 用英文，按“功能模块.用途”写成嵌套对象。
  ```ts
  // ✅ 推荐（语言包里是嵌套对象，调用时用点号）
  cart: { buyNow: 'Buy now', empty: 'Your cart is empty' }
  form: { emailInvalid: 'The email address is invalid.' }
  order: { status: { pending: 'Pending' } }

  // 调用
  $t('cart.empty')
  ```
- **MUST**：**禁止用中文作 key**（如 `'秒杀'`）—— 中文 key 无法国际化、难维护、IDE 不友好。
- **MUST**：**禁止用带空格的 key**（如 `'All Order'`）—— 易出错。
- **MUST**：key 命名见名知意，禁止 `text1`、`tmp`、`aaa` 这类无意义 key。

### 历史遗留 key 处理
- 现有中文 key 和带空格 key **不强制立即重构**（避免大面积回归），但：
  - **MUST**：新代码**不要复用**这些坏 key，用新规范 key。
  - **SHOULD**：改版/重构涉及到的页面，顺手把坏 key 迁移到新规范 key。

---

## 4. 调用方式

### 4.1 三种调用方式
```ts
// 1. 模板里用 $t（最常用）
<button>{{ $t('cart.buyNow') }}</button>

// 2. script 里用 t（在 setup 顶层从 useI18n 解构，回调里也用它）
const { t } = useI18n()
ElMessage.info(t('footer.subscribed'))

// 3. composable 简写 $t（项目自定义，自动注入货币占位符 {cur}）
$t('product.price', { amount: 80 })
```

- **MUST**：模板内用 `$t`，script 内用 `t`。
- `$t` 是项目自定义 composable（`composables/$t.ts`），每次调用都会执行 `useI18n()`，并把 `runtimeConfig.public.currency` 注入为 `{cur}`。价格文案写 `{cur}800`，不要在语言包里写死货币符号。

### 4.2 调用位置的限制（易踩坑）
- **MUST**：`$t`、`useI18n()`、`$tm` 都依赖组件的 setup 上下文。事件回调、`setTimeout`、接口的 `.then` 里直接调用会抛 `Must be called at the top of a setup function`，报错还会被 Vue 吞掉。回调要用的文案在 setup 顶层先取（`const { t } = useI18n()`）或提前算成常量；模板里写 `@click="fn($t('x'))"` 同样会出错。
- **MUST**：有晚到依赖的 `computed`（接口数据、登录态）里不要调用 `$t` / `$path`。依赖一变，computed 会在渲染上下文之外重新求值。文案在 setup 里先算好，computed 只做数据映射。
- **MUST**：跨异步回调做站内跳转时，在 setup 里先保存 `const localePath = useLocalePath()`，回调里用 `localePath('/custom')`。
- **MUST**：`$t()` 不支持 `key[0].sub` 这类方括号写法，会原样返回 key。数组型文案用 `$tm('key')`（`composables/$tm.ts`）取出整个数组，再 `v-for`。
- **MUST**：文案里的 `@` 是 vue-i18n 的链接语法，写成 `'回复 @{name}'` 会编译报错。`@昵称` 这类内容放到模板里拼，语言包里只留动词。

### 4.3 带参数的文案
```ts
// locales/en.ts
offers: { left: '{stock} of {total} left' }

// 调用
$t('offers.left', { stock: 3, total: 10 })
```
- **MUST**：带参数文案用 `{name}` 占位符，调用时把占位符传齐。没传值的占位符会渲染成空字符串，不是原样显示。
- **MUST**：日期、金额按站点语言格式化。日期输入用 `IwDatePicker`，它已经按站点语言出提示和校验。

---

## 5. SEO 文案与 i18n

- **MUST**：页面 SEO（title/description/keywords）通过 `useSEO({ routeKey })` → 匹配 `seoConfig.customRoutes[routeKey]` 的 i18n key。
- **现状**：`config/seo.config.ts` 的 customRoutes 用 i18n key（如 `'seo.home.title'`），对应 `en.ts` 里的 `seo.home.title` 值。
- **MUST**：新增页面时，同步在 `seo.config.ts` 注册 routeKey 并添加对应文案 key。
- **MUST**：标题文案里不要再写品牌名，站点会自动追加“ | iswink”。
- **MUST**：分类名这类晚到的值用函数式文案 `({ values }) => …` 读取；`keyword` 是不带参调用的，不要放占位符。
- **MUST**：SEO 文案必须本地化（非机翻），每个语言独立配置（见 SEO 规范 §5.2）。

---

## 6. 何时不需要 i18n（例外）

以下情况**允许**硬编码：
- 纯技术性字符串（如 console.log 的调试信息）—— 不展示给用户
- 第三方库的配置 key（如 swiper 的 direction: 'horizontal'）
- 代码注释（注释用中文/英文均可，按团队习惯）

---

## 7. i18n 自检清单（提交前打勾）
- [ ] 所有用户可见文案都用 `$t()`/`t()`，无硬编码（含 `aria-label`、`alt`、`placeholder`）
- [ ] 新增的 key 已加到英文语言包，同一段内没有同名 key
- [ ] 新 key 是英文嵌套对象，无中文、无空格，命名见名知意
- [ ] 事件回调和有晚到依赖的 computed 里没有直接调用 `$t` / `$path`
- [ ] 数组型文案用 `$tm`，带参数文案的占位符已传齐
- [ ] SEO 文案（如适用）在 seo.config.ts 注册 + 语言包添加，标题不含品牌名
- [ ] 未复用历史坏 key（中文/带空格）
- [ ] 浏览器里抽查过新文案，没有原样显示的 key
