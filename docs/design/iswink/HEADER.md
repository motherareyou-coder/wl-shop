# iswink 页头菜单规范

适用于 02A 青碧漓江前台的分类导航、个人中心和语言入口，以及登录页的语言菜单。修改这些区域前，先看[四种状态的实测截图](./system.html#header-menus)，再按[组件分工](#组件分工)找到正式实现。图标、间距和交互在共用组件里维护，页面沿用组件默认表现。

## 入口与内容

| 状态 | 要保留的行为 | 实测样板 |
| --- | --- | --- |
| 游客 | 桌面悬停显示 Sign in、Create account。点击头像直达登录。登录和注册都保留当前页的路径、查询参数与锚点，注册保留 `type=1` | [游客菜单](./header-guest.png) |
| 已登录 | 点击头像直达 My account。悬停时旅行布局依次显示 My account、My travel、Shop orders。Sign out 单列在细分隔线下方。保留原权限、退出逻辑和本地化跳转 | [账户菜单](./header-member.png) |
| 语言 | 页头和登录页始终显示地球。只列 Nuxt i18n 启用的语言。当前为 English，带对勾与 `aria-current`。再选当前项，关闭菜单并保留地址、滚动位置及表单内容。其他已启用语言通过 `useSwitchLocalePath` 切换 | [桌面语言](./header-globe.png) |
| 窄屏与触屏 | 所有宽度点按头像均直达登录或账户。1024px 及以下使用链接，地球仍可点开。1025px 起头像另支持鼠标悬停、Enter、空格和上下键展开快捷菜单 | [手机语言](./header-language.png) |

## 组件分工

- [AppHeader](../../../components/AppHeader.vue) 收到 `open` 时关闭其余面板。分类、语言、个人中心最多展开一个。打开移动抽屉或跨越导航断点时收起原面板。
- [IwHeaderMenu](../../../components/iw/HeaderMenu.vue) 负责图标按钮、面板、延时、焦点与关闭逻辑。[LanguageSelect](../../../components/LanguageSelect.vue) 提供语言选项，账户内容由 AppHeader 传入。保留 `.iw` 主题、`iw-icon`、[IwIcon](../../../components/iw/Icon.vue) 和本地化的可读名称。前往页面用链接，执行操作用按钮。
- [AppMenu](../../../components/AppMenu/index.vue) 继续负责分类与行程预览。遵循[分类规则](./README.md#controls)，圆角放在照片上，避免裁掉末行首字母。见[重庆示例](./menu-label.png)。

## 视觉对照

数值以 [tokens.css](../../../assets/css/iswink/tokens.css) 和 IwHeaderMenu 为准。下表按默认字号 16px 换算，截图是高分辨率局部图，尺寸按 CSS 像素核对。

| 部位 | 规则 |
| --- | --- |
| 图标按钮 | 点击区域至少 44 × 44px，图标 20px。展开时用浅青底 `--iw-selected` 和品牌绿 `--iw-brand`。相邻图标的键盘焦点圈向内收 3px |
| 面板 | 距按钮底部 8px，英文站右边对齐。暖白 `--iw-paper`、1px `--iw-border`、`--iw-r-card` 圆角、`--iw-elevation` 轻阴影。内距 8px |
| 宽度与溢出 | 账户、语言菜单常规最小宽度分别为 12.5rem 和 9.5rem，约 200px 和 152px。按内容与可用宽度伸缩，长文字换行，短屏在菜单内部滚动 |
| 菜单行 | 至少 44px 高，内距上下 8px、左右 12px。图标 18px，图文间隔 12px。用 Manrope、`--iw-small`、`--iw-medium` 和 `--iw-r-control`。悬停、键盘焦点和当前页使用浅青底，当前语言用品牌绿文字与右侧对勾 |

## 交付前验收

1. **鼠标**　停留 120ms 展开，移出后留 160ms 缓冲。斜向移入菜单时保持展开。依次操作账户、地球和目的地，确认没有叠层或延迟重开。点外部、选择当前页或跳转后收起。点头像后移到目标页的地球，按 Esc 还焦。另测头像悬停后移到地球，按 Esc 还焦。
2. **键盘**　检查按钮的 `aria-expanded` 与展开后的 `aria-controls`。用 Enter 展开，↓ 和 ↑ 分别进入首项和末项，面板内循环移动。分别在悬停打开、焦点仍在图标、焦点进入面板时按 Esc，确认收起并回到触发按钮。用 Tab、Shift+Tab 检查焦点可见且能离开。
3. **多端**　按[响应式清单](./IMPLEMENTATION.md#本地复测)检查手机、平板双向、桌面及相邻断点，重点看 1024 与 1025px。检查触屏单击、抽屉切换、横屏短窗口、商城入口开关和长文案。对照首页、登录页、旅行页和商城页的首屏 HTML 与客户端接管结果。
4. **回归与记录**　使用本地预览并拦截写请求。在[本地复测命令](./IMPLEMENTATION.md#本地复测)中追加 `--pages home` 可运行包含 [check_header](../../../scripts/check-iswink.py) 的首页回归，覆盖游客菜单、Esc、菜单互斥和当前语言。另测模拟登录、回跳、行程、商城订单、退出及触屏。按[复测记录](../../release/UI-CONTROLS.md)交付同尺寸截图、测试环境、实测结果和未测项。规则变化时同步更新本页及对应样板。
