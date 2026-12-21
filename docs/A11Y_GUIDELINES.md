# 可访问性（a11y）开发规范

> **强制等级**：**SHOULD**（强烈建议，部分条款 MUST）。a11y 与 SEO 高度重合 —— 搜索引擎就是最大的"残障用户"。
> **触发场景**：写任何交互元素、表单、图片、动态内容。
> **总纲入口**：本规范是 `CLAUDE.md` 约束 5 的详细展开。
> **SEO 关联**：良好 a11y 直接提升 SEO（语义化、alt、键盘可访问都是 Google 排名信号）。
> **视觉数值的来源**：目标尺寸、焦点、过渡时长和减少动态效果的做法以[视觉规范 §4](./design/iswink/README.md#4-布局与交互)和 [tokens.css](../assets/css/iswink/tokens.css)为准。

---

## 1. 核心原则

- a11y 不是额外负担，而是**写出语义化、可机器理解代码**的副产品。
- 本规范与 SEO 规范重叠部分（alt、语义化）以 SEO 规范为准；a11y 专有部分（键盘、焦点、ARIA）在本规范。

---

## 2. 语义化 HTML（与 SEO 规范 §1.3 一致，重申 MUST）

- **MUST**：导航用 `<nav>`、页脚用 `<footer>`、主内容用 `<main>`、独立内容用 `<article>`/`<section>`。
- **MUST**：列表用 `<ul>`/`<ol>`，不用 `<div>` 模拟列表。
- **MUST**：每页唯一 `<h1>`，heading 层级递进不跳级（见 SEO 规范 §2.4）。

---

## 3. 交互元素（MUST，最易违反）

### 3.1 用正确的元素
- **MUST**：可点击触发动作的元素用 `<button>`，**禁止用 `<div>`/`<span>` 模拟按钮**。
  ```html
  <!-- ✅ 正确 -->
  <button @click="submit">Submit</button>
  <!-- ❌ 错误（div 当按钮，键盘不可访问） -->
  <div @click="submit">Submit</div>
  ```
- **MUST**：跳转用 `<a>` / `<nuxt-link>`，**禁止用 `<div>` + click 跳转**。
- **MUST**：`<button>` 若纯图标，必须有 `aria-label`。
  ```html
  <button @click="close" aria-label="Close dialog">
    <Icon name="icon:close" />
  </button>
  ```

### 3.2 项目现状参考
- 旅行布局 `layouts/travel.vue` 自带跳到正文的链接（`.skip-main`，聚焦后才显示）和唯一的 `<main id="travel-main" tabindex="-1">`。页面不要再嵌套 `<main>`，也只保留一个 `<h1>`（列表页用 `IwPageIntro`，账户页用 `IwAccount`）。
- 链接进详情、按钮开对话框：整卡可点用 `IwCard`（渲染为链接），操作用 `IwButton`（传 `to` 渲染链接，提交时传 `type` 和 `loading`）。整卡可点时内部不再嵌套可点击控件。
- 图标按钮用 `.iw-icon` 并提供可读名称，例如 `<button class="iw-icon" :aria-label="$t('iw.close')">`；纯图标一律用 `IwIcon`（自带 `aria-hidden="true"`）。
- 多项选择用 `IwChoices` / `IwOptions`（`.iw-choice` + `aria-pressed`），文字筛选用 `.iw-tab`。
- 弹窗用 `IwDialog`：原生 `<dialog>` + `showModal()`，支持 Escape 关闭，关闭后把焦点送回触发它的元素。
- 横滑列表用 `IwRail`：外层 `role="group"` 和 `aria-label`，并给出首末两个按钮作为横滑的替代操作。
- 加载、失败、无访问权用 `IwLoadState` / `IwNotice`（`role="status"` 或 `role="alert"`）；常见问题用 `IwFaq`（原生 `details` / `summary`）。

---

## 4. 图片（与 SEO 规范 §2.5 一致）

- **MUST**：所有 `<NuxtImg>`/`<AppImage>`/`<img>` 必须有 `alt`。
- **MUST**：信息性图片 alt = 描述（如商品名）；装饰性图片 `alt=""`（明确标记为装饰）。
- 详见 `docs/SEO_GEO_GUIDELINES.md` §2.5。

---

## 5. ARIA 属性（SHOULD）

### 5.1 何时用 ARIA
- **SHOULD**：原生 HTML 无法表达语义时才用 ARIA（如动态弹窗、自定义控件）。
- **原则**："No ARIA is better than bad ARIA"。能用原生 HTML（button/nav/main）就别用 ARIA。

### 5.2 常用 ARIA
| 场景 | 属性 |
|---|---|
| 图标按钮 | `aria-label="动作描述"` |
| 弹窗/对话框 | `role="dialog"` + `aria-modal="true"` |
| 加载状态 | `aria-busy="true"` 或 `role="status"` |
| 动态提示 | `role="alert"`（错误）/ `role="status"`（信息） |
| 隐藏内容（视觉） | `sr-only` 类（非 `display:none`） |
| 当前页/选中态 | `aria-current="page"` / `aria-selected="true"` |

### 5.3 sr-only（视觉隐藏但可读）
- **MUST**：视觉隐藏文案但需 SEO/屏幕阅读器可读时，用 `sr-only` 类，**禁止 `display:none`**（搜索引擎可能忽略）。
- 用法示例：`<h1 class="sr-only">Private China tours and travel companion service</h1>`（仅在标题不适合视觉展示时使用；iswink 前台的页面标题一般是可见的 `.iw-display`）。
- `.sr-only` 工具类已定义在 `assets/css/common.scss`（全局可用），无需重复定义。

---

## 6. 键盘可访问（SHOULD）

- **SHOULD**：所有交互元素可用 Tab 键聚焦、Enter/Space 触发（原生 button/a 天然支持）。
- **SHOULD**：自定义控件（如自定义下拉、轮播）需实现键盘操作（方向键、Enter）。
- **SHOULD**：可见的焦点样式（`:focus-visible`），勿全局 `outline: none`。
- **MUST**：禁止用 `<div tabindex="0" @click>` 模拟按钮（用 `<button>`）。

---

## 7. 表单可访问性（SHOULD）

- **SHOULD**：每个表单控件有关联的 `<label>`（`for` + `id`，或包裹式 label）。
- **SHOULD**：必填字段用 `aria-required="true"` 或 label 标注 `*`。
- **SHOULD**：错误提示用 `aria-describedby` 关联，`role="alert"`。
- **MUST**：iswink 前台的表单用 `IwInput` 或 `.iw-field` + `.iw-input`：标签常驻，错误用 `aria-invalid` 与 `aria-describedby` 关联到 `.iw-error`；提交中禁用重复触发并标 `aria-busy`，失败时保留已填内容。

---

## 8. 颜色对比度（SHOULD）

- **SHOULD**：文字与背景对比度满足 WCAG AA：正文 ≥4.5:1，大字 ≥3:1。
- **项目现状**（2026-12-21 按 `tokens.css` 计算）：iswink 主题的辅助文字 `--iw-muted #516661` 在 `--iw-paper #fdfcf8` 上约 5.98:1、在白色面板上约 6.13:1；正文 `--iw-ink` 在暖白上约 13.86:1；主按钮（品牌绿底、暖白字）约 6.86:1。正文和辅助文字都达标。改 token 后重新算一遍。
- 焦点和错误用独立色值（`--iw-focus`、`--iw-danger`），并同时给位置、边线或文字提示，不只靠颜色区分。

---

## 9. a11y 自检清单（提交前打勾）
- [ ] 可点击元素用 `<button>`/`<a>`，非 `<div @click>`
- [ ] 图标按钮有 `aria-label`
- [ ] 所有图片有 alt（信息性描述 / 装饰性空 alt）
- [ ] 弹窗用 `IwDialog` 或带 `role="dialog"` + `aria-modal`，Escape 可关，关闭后焦点回到触发处
- [ ] 触控目标不小于 44 × 44px（`--iw-target`）
- [ ] 横滑区有首末按钮等替代操作
- [ ] 视觉隐藏内容用 `sr-only`，非 `display:none`
- [ ] 可 Tab 聚焦，有可见的焦点样式（`:focus-visible`）
- [ ] 表单控件有 label，错误用 `aria-invalid` / `aria-describedby` 关联
- [ ] 开启“减少动态效果”后过渡取消
- [ ] 文字对比度达标
