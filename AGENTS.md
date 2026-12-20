# wl-shop 前台协作

接手 iswink 时先读[项目记忆](docs/release/BRIEF.md)，再从[分工与验收](docs/release/README.md)定位本次任务。跨模型共用这两份文档。已过期的设计探索、运营草稿和旧验收截图不代表当前实测状态。

对 iswink 前台做视觉或交互改动时，先读 [视觉规范](docs/design/iswink/README.md)、[Vue 样板与验收](docs/design/iswink/IMPLEMENTATION.md)，以及 [CLAUDE.md](CLAUDE.md) 开头列出的工程规范。与任务无关的后端或工具代码无需套用视觉规则。

- 旅行页面复用 `layouts/travel.vue`、`components/iw/` 和 `assets/css/iswink/`。新页面从同类正式样板开始。沿用品牌资源和已有断点。先检索可复用组件，再决定是否扩展。
- 保留项目的接口、权限、SSR、i18n、SEO、分析事件和业务跳转。正式页面使用真实数据和明确的空态。设计预览的脚本、示例用户与 noindex 只留在样稿中。
- 修改后检查手机、平板双向、桌面和相邻断点。在本地拦截写请求，记录实际测试过的交互和未覆盖的状态。共享主题调整同步更新样板与验收记录。
