# 2026-12-20 · 错误页与局部恢复验收

[桌面 404](../design/iswink/error-desktop.jpg) · [手机 404](../design/iswink/error-mobile.jpg) · [手机 503](../design/iswink/error-retry.jpg) · [视觉规范](../design/iswink/README.md#错误与恢复)

## 直接验收

本地预览在运行时，打开下列路径。测试用的不存在地址保留在文档和自动检查中，网站导航及站点地图没有增加演示入口。

| 场景 | 期望结果 |
| --- | --- |
| `/en/404`、`/missing` | HTTP 404、noindex、品牌页头和一个主标题。首选回首页，另可看旅行灵感 |
| `/en/case/missing`、`/en/packages/missing`、`/en/staff/missing` | 回到行程、路线或当地团队目录 |
| `/en/articles/missing`、`/en/articles/planning/missing` | 回攻略列表。没有将过期内容重定向到首页 |
| `/en/product/invalid`、`/en/bargin/invalid` | 商城开启时回商品目录，关闭时回首页。入口开关不负责交易权限 |
| `/en/share/travel-order/no-id` | 分享页保留说明和服务入口，不显示订单资料。传入非法 ID 时不请求订单 |
| 接口故障、无记录、筛选无结果 | 局部失败允许原处重试，空结果保留筛选与重置。无权访问的记录不泄漏详情 |

## 证据与复测

构建基线为 `codex/iswink-shop-entry` 上的 `518f185` 加本次改动。Nuxt 3.15.2 的本地 SSR 构建在 `.cache/iswink-recovery-ready/.output`，生成时间为北京时间 22:34:34。两个引擎各自运行[异常检查](../../scripts/check-iswink-errors.py)，测试服务器仅监听本机，失败由模拟接口产生。业务状态码与上游 HTTP 错误分别测试。

- 每个引擎检查商城关闭时的 21 个请求和开启时的 2 个请求。覆盖 400、401、403、404、408、410、429、500、503、504，以及空数据和非 HTTP 业务错误码。检查真实响应状态、原地址、noindex、主标题、主要动作和不显示接口原文。直接访问 `/en/503` 是未知路由，预期为 404。
- 普通 404、行程 404、403 和 503 按 13 个尺寸、两个引擎检查，共 104 次。宽度为 320、390、640、720、721、834、1024、1025、1194、1440、1441、1920、1921。保留其中六档的 48 张截图。本机查看 `.cache/iswink-errors/verified/index.html`。切换全部组合后均能解码，宽度正确。
- 3377 本机预览中，Chromium 分别开启和关闭 JavaScript，点击通用页两条链接和行程、团队、攻略、商品的主操作。12 次均到达预期地址，并返回 200 和一个主标题。
- 用键盘重试 503，验证地址不变，接口恢复为空记录后显示 404，再回列表。行程、人员、攻略、商品、两组分类和分享记录分别模拟失败与重试。分类为 null 时曾导致导航重复请求并在浏览器接管时闪动，现已统一为空数组。
- 模拟账户恢复登录，修正评论区初始渲染不一致。验证评论和动态加载失败后重试，评论与回复提交失败后保留草稿，重试成功后清空。取消删除不产生请求，确认时仅拦截到一笔对应编号的删除请求。
- [原 19 组回归](./FLOW-QA.md)在同一份构建、同一快照 `d5c1922956e2` 复测通过，69 个状态、1,656 次布局检查、552 张截图。异常页检查单独计数。首次 WebKit 旅行测试在最后一页通过后关闭驱动时停滞，退出码非零。保留 `.cache/release-flow/recovery-ready/` 的失败记录。用 3350 起始端口重新跑 WebKit 旅行和账户，4 组全部通过。汇总使用这次重跑和其余三组原始进程结果，见 `.cache/release-flow/recovery-verified/version.json`、`recovery-verified-audit.json` 与 `recovery-verified-review/index.html`。离线查看、截图解码和 ZIP 校验通过。

在项目根目录运行下列命令。WebKit 单独安装时先在对应终端设置 Playwright 浏览器目录。

```powershell
python -B -X utf8 scripts/check-iswink-errors.py --server .output/server/index.mjs --browser chromium --out .cache/error-checks/chromium
python -B -X utf8 scripts/check-iswink-errors.py --server .output/server/index.mjs --browser webkit --out .cache/error-checks/webkit
```

本次没有写入真实账户、评论、订单或交易。当前预览使用本机接口，不能直接复制至生产。部署后检查 CDN 和代理保留原响应状态与页面正文。若代理在请求到达 Nuxt 之前直接返回默认错误页，需在对应服务配置中处理。真机、断网、网关宕机和公网抓取仍需在目标环境检查。
