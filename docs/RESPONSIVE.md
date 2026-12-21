# 响应式开发规范

> **强制等级**：**MUST**。所有前端代码必须响应式，兼容手机 H5、平板、PC（含 PC 窄窗口）。
> **触发场景**：写任何页面/组件、改布局、加交互元素。
> **总纲入口**：本规范是 `CLAUDE.md` 约束 3 的详细展开。
> **兼容范围**：iOS Safari、Android Chrome、iPad、PC Chrome（含窗口缩窄至 720px 以下）。
> **视觉数值的来源**：各档的栅格、间距、内容上限和导航表现以[视觉规范](./design/iswink/README.md#4-布局与交互)和 [tokens.css](../assets/css/iswink/tokens.css)为准，本规范只讲写法和检查项。

---

## 1. 核心原则

- **MUST**：所有前端代码必须响应式，禁止写死尺寸导致某端布局崩坏。
- **MUST**：一个页面只写一份 SSR 可见的结构，用 CSS 切换布局。旅行、商城、促销、会员和账户页自 2026-12 起都走 `layout: 'travel'`，不再按设备拆成两套组件。
- **核心关系**：SEO 与响应式冲突时优先 SEO（见 `CLAUDE.md` 约束 1）。首屏和可收录内容必须出现在 SSR 输出的 HTML 里。

---

## 2. 断点体系（统一标准，勿混用）

### 2.1 CSS 断点（`assets/css/iswink/tokens.css`，5 档）

| 断点 | 范围 | 栅格 | 导航 | 典型设备 |
|---|---|---|---|---|
| `≤720` | 手机 | 6 栏，间隔 16px | 折叠 | iPhone/Android |
| `721-1024` | 平板竖屏 | 12 栏，间隔 20px | 折叠 | iPad 竖屏 |
| `1025-1440` | 平板横屏/小 PC | 12 栏，间隔 24px | 展开 | iPad 横屏、小屏笔记本 |
| `1441-1920` | 标准 PC | 12 栏，间隔 24px | 展开 | 桌面显示器 |
| `≥1921` | 大屏 PC | 12 栏，间隔 32px | 展开 | 4K/超宽屏 |

- 卡片列数、表单排列和内容上限随这几档变化，与视觉规范 §4 相同；具体数值是 `tokens.css` 里对应的 `--iw-*` 变量，不要在页面里另写一份。
- **MUST**：新页面的媒体查询只用 720、1024、1440、1920 这四个边界，写法与 `tokens.css` 一致（`@media screen and (max-width: 720px)`、`(min-width: 721px) and (max-width: 1024px)`）。导航栏为中等宽度桌面单独收紧过间距，那属于外壳，不是给页面用的断点。

### 2.2 JS 断点

`useAppStore()` → `isPC` / `isMobile` / `deviceType`（`'pc'` / `'mobile'`），阈值为 ≤720px。

- **MUST**：页面内容不用它决定渲染什么。它只给 CSS 做不到的行为用，目前是导航和客服等外壳组件（`AppHeader`、`AppMenu`、`MobileMenu`、`AppChat`、`AppModal`、`AppList`、`AppSelect`）以及接口请求头 `terminal`（`plugins/api.ts`）。

---

## 3. 写法：单一结构 + CSS

项目原先的“PC.vue + Mobile.vue 双组件”和 `v-if="isPC"` 分支已随 2026-12 改版全部移除，**MUST** 不要再引入。

1. **先取 token**。章节留白、面板内距、卡片列数、页面左右留白用 `--iw-section`、`--iw-padding`、`--iw-cols-cards`、`--iw-inset`、`--iw-gutter`，它们已经按 5 档断点取值。
2. **再用公共类和组件**。正文宽度交给 `.iw-container`，栅格用 `.site-grid.iw-grid`，卡片列表用 `.iw-grid-cards`。需要横滑的列表用 `IwRail`：宽屏沿用卡片网格，≤720px 横滑并给出首末按钮。
3. **最后才写媒体查询**。只在 token 表达不了时写，例如排列方向、双栏并排改成上下、窄屏隐藏次要信息。
4. 两端差异大的区块也渲染在同一份结构里，用 CSS 决定显示哪一组，不要用 JS 判断设备后切换组件。

平板（721–1024）在 JS 层算 PC、在 CSS 层有独立样式。页面内容不依赖 JS 判断后，这个差异只影响上面的外壳组件。

---

## 4. 图片/资源响应式

- **MUST**：图片用 NuxtImg 或 picture，带替代文字、`width`/`height` 和响应式图源（见 SEO 规范 §2.5）。
- **MUST**：首张横幅优先加载，其余按可视位置加载。
- **MUST**：开启“减少动态效果”时取消过渡；首屏轮播默认手动。

---

## 5. SSR 注意事项（关键，易踩坑）

- **`isPC` / `isMobile` 的来源**：SSR 阶段由 `plugins/device.server.ts` 按 user-agent 设定（移动 UA 记为手机，其余记为 PC，`bodyWidth` 取 375 或 1440）；客户端 `plugins/ready.client.ts` 调 `useAppStore().listen()` 后改按 `body.clientWidth <= 720` 判定。两者口径不同，所以可收录内容不能依赖它。
- **MUST**：涉及 `window` / `document` / `localStorage` 的代码必须 `import.meta.client` 守卫。
- dev 默认关闭 SSR（`ENABLE_SSR` 不为 `true` 时）。验证 SSR 结果要跑 `pnpm build:prod` 再起预览，步骤见 [IMPLEMENTATION.md「本地复测」](./design/iswink/IMPLEMENTATION.md#本地复测)。

---

## 6. 响应式自检清单（提交前打勾）

- [ ] 主视口 390×844、834×1194、1194×834、1440×900 各看一遍
- [ ] 补查 320、720、721、1024、1025、1441、1920、1921 和宽屏
- [ ] 没有写死的 `width` / `font-size` 导致某端溢出（用 `--iw-*` 变量或媒体查询）
- [ ] 触控目标不小于 44 × 44px（`--iw-target`）
- [ ] 整页没有横向滚动条，横滑只出现在带首末按钮的 `IwRail` 里
- [ ] 长英文标题、长分类名在窄屏下正常换行
- [ ] SSR 阶段首屏和可收录内容可见，没有被 JS 设备判断藏掉
- [ ] 开启“减少动态效果”后过渡取消，内容仍完整
- [ ] 跑过 `python scripts/check-iswink.py --url http://127.0.0.1:3000`（需要时加 `--browser webkit`、`--pages`、`--trip`、`--staff`）
