# 代码风格规范

iswink 前台新页面和改版页面统一遵循 [视觉规范 v1.0](./design/iswink/README.md)。优先复用 [主题变量](../assets/css/iswink/tokens.css) 与 [公共组件样式](../assets/css/iswink/components.css)，按 [交互样张](./design/iswink/system.html) 核对多端布局、品牌与控件状态。组件从 [components/iw/](../components/iw/) 起步，样板见 [IMPLEMENTATION.md](./design/iswink/IMPLEMENTATION.md)。

> **强制等级**：**MUST**。新增/修改代码必须与项目现有风格一致。
> **触发场景**：写任何 .vue / .ts / .scss 文件、改布局结构。
> **总纲入口**：本规范是 `CLAUDE.md` 约束 2 的详细展开。

---

## 1. 代码格式（由 ESLint @antfu 强制，不可违反）

| 项目 | 规则 |
|---|---|
| 缩进 | **Tab**（非空格，eslint 实际强制） |
| 引号 | 单引号 `'` |
| 分号 | **无分号** |
| 大括号 | 同行，`if (x) {` |
| import | 模块导入在前，类型导入用 `import type` |
| 路径别名 | `~/` 或 `@/` 指向项目根 |

```ts
// ✅ 正确
import type { Product } from '~/types'
import { chunk } from 'lodash-es'

const list = computed(() => {
	if (!data.value) return []
	return chunk(data.value, 3)
})

// ❌ 错误（缩进空格、有分号、双引号）
import { chunk } from "lodash-es";
const list = computed(() => {
  if (!data.value) return [];
})
```

---

## 2. 命名约定

### 2.1 组件命名（项目实际规律，非"全部 App 前缀"）

项目组件命名分两类，按**职责**判断：

| 类型 | 命名规则 | 例子 | 判断标准 |
|---|---|---|---|
| **容器/布局类** | `App` 前缀 + PascalCase | AppHeader、AppFooter、AppModal | 含布局/状态管理/全局职责 |
| **iswink 公共前台组件** | 放在 `components/iw/`，文件名 PascalCase，使用时带 `Iw` 前缀 | IwButton、IwCard、IwLoadState、IwDatePicker | 旅行、商城、会员页共用的按钮、卡片、表单和状态提示 |
| **页面私有小组件** | 语义命名，**不带 App** | ProductPrice、CartNav、CodeSender、PswEye | 纯展示/单一功能 |

- **MUST**：新建组件前先判断职责。是容器/布局类 → 加 `App` 前缀；是业务小组件 → 语义命名。
- **MUST**：iswink 前台的新组件先查 [components/iw/](../components/iw/) 有没有现成的。要新增跨页面共用的组件就放进这个目录（目录名就是前缀，Nuxt 自动导入为 `IwXxx`）；只在一个页面用的组件放在 `pages/<页面>/components/`。
- **MUST**：组件名用 PascalCase，`defineOptions({ name: '组件名' })` 必填且与文件名一致。

### 2.2 目录/文件命名
- 目录：kebab-case（`product-list`、`forgetPassword` 是历史例外，勿新增）
- 组件文件：PascalCase（`AppSwiper.vue`、`ProductPrice.vue`）
- 工具/composable 文件：camelCase（`useAPI.ts`）或 `$` 前缀（`$api.ts`）
- 样式文件：与同名 .vue 一致。改版后的页面和 `components/iw/` 的组件多数直接写 `<style scoped>`（纯 CSS 加 `--iw-*` 变量），需要嵌套或计算时才用 SCSS

### 2.3 CSS 类名（BEM）
- **MUST**：页面私有样式按 BEM `block__element--modifier`，kebab-case
  ```scss
  .plan-form { }                    // block
  .plan-form__title { }             // element
  .plan-form__title--compact { }    // modifier
  ```
- **MUST**：禁止用 `#id` 写样式，用 class。
- **MUST**：iswink 前台的公共类（`iw-action`、`iw-action--outline`、`iw-card`、`iw-panel`、`iw-field`、`iw-grid` 等）只在 [components.css](../assets/css/iswink/components.css) 定义。页面和组件直接使用，不在自己的样式里复写同类名或改它们的取值；要调整就改公共文件，并同步[规范页](./design/iswink/system.html)。
- **SHOULD**：scoped 样式优先；全局样式只用于需跨组件复用的。

### 2.4 composables / stores / utils 命名
- composables：`useXxx`（useAPI、useSEO）或 `$xxx` 简写（`$api`、`$path`、`$t`）
- stores：`useXxxStore`（useAppStore、useUserStore），**options API 风格**（state/getters/actions）
- utils：camelCase 工具函数

---

## 3. Vue 组件结构约定

### 3.1 标准结构顺序
```vue
<script setup lang="ts">
// 1. 类型导入
import type { Product } from '~/types'
// 2. 第三方库导入
import { chunk } from 'lodash-es'
// 3. defineOptions（必填 name）
defineOptions({ name: 'TripCard' })
// 4. props / emits / model
const props = defineProps<{ ... }>()
// 5. composables / store
const appStore = useAppStore()
// 6. 响应式状态
const count = ref(0)
// 7. computed
const list = computed(() => ...)
// 8. 方法
function handleClick() { ... }
// 9. 生命周期 / 数据请求
const { data } = await useAPI(...)
</script>

<template> ... </template>

<style lang="scss" scoped> ... </style>
```

### 3.2 关键约定
- **MUST**：`<script setup lang="ts">`，禁止 options API 写组件（stores 用 options 是另一回事）。
- **MUST**：`defineOptions({ name: '...' })` 必填。
- **MUST**：内部跳转用 `$path()`（自动加 i18n 前缀），禁止手拼 URL。
- **MUST**：访问 `window`/`document`/`localStorage` 必须 `import.meta.client` 守卫。
- **MUST**：禁止组件内裸 `$fetch`/`useAsyncData+$api`，统一用 `useAPI`（详见 `docs/API_GUIDELINES.md`）。

---

## 4. 样式与 CSS 变量

### 4.1 CSS 变量体系
- **主题变量**：[tokens.css](../assets/css/iswink/tokens.css) 的 `--iw-*`，挂在 `.iw` 作用域下，由 `layouts/travel.vue`、登录布局和 `error.vue` 提供。颜色、字号、字重、间距、圆角、章节留白和内容宽度都从这里取，并已按 5 档断点赋值。各变量的用途见视觉规范 §2、§3。
- **MUST**：页面和组件用 `--iw-*` 表达颜色、字号和间距，不写品牌色的色值，也不在页面里覆盖这些变量。
- **旧变量**：[var.scss](../assets/css/var.scss) 的 `--brand-*`、`--text-*`、`--background-*` 是改版前的全局层，现在只给旧外壳组件和 Element Plus 桥接。[travel.scss](../assets/css/iswink/travel.scss) 在 `.travel-layout.iw` 下把 `--brand-orange`、`--text-primary`、`--el-color-primary` 等指到对应的 `--iw-*`。新代码不要读旧变量，也不要按它们原来的取值理解当前站点的配色。

### 4.2 布局栅格（必须复用，勿新造）
- iswink 前台：正文宽度用 `.iw-container`，栅格用 `.site-grid.iw-grid`（列数沿用 `--grid-columns`），卡片列表用 `.iw-grid-cards`，横滑用 `IwRail`。不要在同一个容器上叠加旧版横向内距。
- 旧栅格 `.site-container`、`.site-grid` 和 `assets/css/site-grid.scss` 的 modifier 只在旧外壳组件里还有用，新页面不要再用。
- **MUST**：改布局时优先复用现有公共类和栅格系统。

### 4.3 字体
- iswink 前台：正文和标题用 `--iw-sans`（`Iswink Sans`，项目内置的 Manrope 固定字重实例），少量强调用 `--iw-serif`（`Iswink Serif`，Newsreader Italic 400）。字重只用 `--iw-regular`、`--iw-medium`、`--iw-bold`。字体文件和许可在 `assets/fonts/iswink/`。
- 字号用视觉规范 §3 的角色类（`.iw-display`、`.iw-heading`、`.iw-title`、`.iw-lead`）或对应的 `--iw-*` 变量，单位 rem。
- `font-display: swap` 已在 `tokens.css` 的 `@font-face` 里声明。`"MiSans Latin"` 仍是 `body` 的兜底字体（见 `nuxt.config.ts` 的首屏内联样式），`.iw` 作用域内以 `--iw-sans` 为准。

---

## 5. TypeScript 规范
- **MUST**：`<script setup lang="ts">`，所有类型定义放 `types.ts`。
- **MUST**：导入类型用 `import type { ... }`。
- **MUST**：禁止 `any`（必要时用泛型或具体 unknown 处理）。
- **MUST**：禁止滥用 `as` 类型断言（除非有明确依据）。
- **MUST**：函数参数、props、emits 必须有类型注解。

---

## 6. 反模式清单（禁止）
- ❌ 组件内写业务逻辑（应放 composable/store）
- ❌ 裸 DOM 操作（`document.getElementById` 等，用 ref）
- ❌ 硬编码（数值/字符串/URL，用常量或 i18n）
- ❌ `any` 类型、滥用 `as`
- ❌ 组件间直接通信（用 props/emits 或 store）
- ❌ 组件内裸 `$fetch`/`useAsyncData+$api`（用 `useAPI`）
- ❌ `#id` 写样式（用 class）
- ❌ options API 写组件
- ❌ 手拼内部 URL（用 `$path()`）
- ❌ 在页面里复写 `.iw-*` 公共类、覆盖 `--iw-*` 变量，或把 PC / 手机拆成两套组件（写一份结构，用 CSS 切换，见 `docs/RESPONSIVE.md`）
