# B · 英文站主流程回归

**2026-12-20，最终验收包 19/19 组通过。** 定制人数、再次填写、攻略分类和商城筛选四项问题已在同一包上复测通过。结果限于本地前台。未登录真实账号、发信、向后台提交询单或进行交易。

## 错误页更新后的复测

22:34 构建重新完成下列 19 组回归。另对 404 等异常页面和站内错误提示做了专项测试。最新记录、WebKit 重跑说明和证据路径见[错误页与局部恢复验收](./ERRORS.md)。以下保留 16:55 构建的原始记录。

## 本次版本与证据

| 核对项 | 结果 |
| --- | --- |
| 运行版本 | `.cache/iswink-release-ready/.output`，Nitro 构建时间 `2026-12-20T08:55:48.523Z`，北京时间 16:55:48。分支 `codex/iswink-shop-entry`，基线 `31a0fb1055a0` 加工作区改动。Windows、Nuxt 3.15.2、Nitro 2.10.4、Node 22.22.3、Python 3.10、Playwright 1.60 |
| 数据批次 | 09:34 匿名 GET 行程、人员、攻略分类三个公开列表，HTTP 均为 200。快照 `public-checked.json` 的 SHA-256 前 12 位为 `d5c1922956e2`。20 条行程、6 位人员、4 个一级及 27 个子分类。浏览器详情按同一快照的编号提取，实际详情接口另见[内容核对](./CONTENT.md) |
| 19 组 | Chromium、WebKit 各 4 组页面和 4 组交互。另查两套 SSR 数据和一次分页地图。两个引擎独立上下文，账号、订单、商城、支付和后台攻略均为本地样例。浏览器拦截写操作、WebSocket 和外部连接，只读样例日志仅出现 GET、OPTIONS |
| 视口 | 每个引擎 69 种状态，每种 12 个宽度，共 1,656 次布局检查。390×844、834×1194、1194×834、1440×900 留图，另查 320、720、721、1024、1025、1441、1920、1921 像素宽度。检查主标题、主要区域横向溢出、脚本和水合错误。交互在脚本指定宽度执行 |
| 本机证据 | 以下路径相对 `.cache/release-flow/`。版本见 `confirm/version.json`，退出码及图片缺口见 `confirm/results.json`，统计和压缩包校验值见 `confirm-audit.json`。用 `confirm-review/index.html` 切换引擎和设备，或解压 `confirm-review.zip`。552 张长图均已解码并核对宽度，ZIP 完整性通过。另在 Chromium 打开离线页，检查四组切换、原尺寸、前后翻页及不同宽度和引擎的截图，见 `confirm-gallery.json` |

## 失败复现和修复验收

以下失败均来自早期构建。12 月 19 日的 `baseline`、`candidate`、12 月 20 日 09:33 的 `checked` 及 09:40 的 `review` 仅保留作历史证据。验收统计和截图均取自 16:55 构建。

| 已修复 | 复现步骤与旧版结果 | 最终包双引擎复测 |
| --- | --- | --- |
| P1 · 定制人数 | `/en/custom` 选择 Guilin、日期、预算、附加服务，按原提示填 `2 adults 1 child`，请求仅记 2 人。证据见 `custom-first/` | 混合文本、0、负数、小数均提示错误且没有提交。改填 3 人，模拟失败保留资料，重试参数相同。核对 `travelerCount=3`、日期、邮箱、预算、偏好、陪同及成功页入口 |
| P1 · 再次填写 | 模拟提交成功后点 Submit Another Request，邮箱、日期、人数与预算仍在。证据见 `custom-negative/` | 目的地、日期、人数、邮箱、说明、预算、偏好、附加项与陪同清空。改填北京、另一日期和邮箱，人数预算留空再次提交，请求未携带上一单人数和预算 |
| P2 · 攻略分类 | 直达 `/en/articles?categoryId=24`，标题为 Beijing，下拉框却显示全部。旧包 SSR 未输出选中项，见 `topic-before/before.log` | 从快照找到含“全部”在内超过 6 项的两个组。分别直达 24 和 36，刷新，切换至 49 和 41，再后退。核对 SSR 唯一选中项、接管后选值、标题与地址。每组记录在 `topics.json`。快照无长分类时只跳过此项 |
| P2 · 商城筛选 | 直达 `/en/product-list?sort=high&categoryId=11`，SSR 两个下拉都无选中项，客户端显示空分类及 `relevance`。见 `filters-before/before.log` | 直达和刷新均检查 SSR 唯一选中值及浏览器实际选值为 `11`、`high`。三件样例商品都属于分类 11，首件为最高价的北京画作。清除筛选后恢复默认顺序。本组未比较不同分类的商品数量 |

## 新增上线检查

- 320×610 和 640×320 短屏核对日历与输入框边界、关闭及焦点。注册校验协议阅读入口，四类询单均有隐私链接。正文与页脚检查实际计算样式，避免样式丢失时误判。
- 普通旅行样例关闭订阅，攻略样例单独开启。两引擎均检查无效邮箱、失败后保留、重试后清空、请求字段和退订指引。测试邮箱使用 .invalid，写请求在浏览器拦截。
- 旧构建 `preflight` 在打包期间有格式变更，前后端生成的局部样式标识不一致，商城入口数量断言失败。停止修改文件后完整重建，`confirm` 的 19 组均通过。离线查看器切换四组、两个引擎、四个宽度以及前后翻页和原尺寸检查均通过。

## 实际覆盖

下列路径省略 `/en`。页面检查按状态计数，登录前后、同一路径不同查询和不同数据分别记录。四组页面各保存 `review.json`，交互保存 `actions.json`，陪同登录回跳单独保存 `companion.json`。旅行页交互随页面检查执行。

| 分组 | 入口与检查 |
| --- | --- |
| [旅行与攻略](../../scripts/check-iswink.py) · 16 | 用户协议和隐私说明的服务端正文、目录锚点及页脚常驻链接，首页轮播、菜单、FAQ、简短询单，`/case` 筛选与排序、`/case/11` 详情，`/custom` 定制，`/companion` 回跳与草稿，`/full` 日期、人数、重试和成功入口。另查 `/staff` 与 `/staff/1` 的搜索、语言、专长和人员意向，`/articles`、`/articles/9001` 和三篇行前指南的分类、无结果、正文和清单操作 |
| [账户与订单](../../scripts/check-iswink-account.py) · 17 | `/login`、`/forgetPassword`、`/user` 的注册、登录、验证码场景、密码和资料弹窗。查 `/user/my-travel` 邮箱归集、分页、权限与失败重试，预订单确认和取消、`/user/payment/33?preOrderId=31` 创建失败、超时沿用原单、尾款、`/share/travel-order/41` 分享，以及商城订单物流、收货与删除 |
| [商城与会员](../../scripts/check-iswink-shop.py) · 21 | 首页 Shop → `/product-list` → `/product/78` → `/user/cart` → `/user/checkout` → `/user/review/51`。查搜索排序、游客多规格、会员加购、库存不足、地址、券、下单参数、原单续付、渠道不可用、付款失败、退货和模拟上传、撤销申请、匿名评价、钱包、签到和客服弹层 |
| [套餐与促销](../../scripts/check-iswink-shop.py) · 15 | `/packages` 的六条路线，`/packages/beijing` 的五天行程、定制预填和无效参数。另查 `/seckill` 时段、登录拦截、无效规格、`/combination` 参团、`/bargin/303` 邀请、助力、下单参数及已付和待付原单入口 |
| [SSR](../../scripts/check-iswink-launch.py) 与[分页](../../scripts/check-iswink-sitemap.py) | 后台文章置空、保留三篇站内指南时，地图有 45 个地址。增加三篇样例后，仅正文够长的 9001 进入地图，共 46 个。两套均为 0 问题、0 提示。检查标题、canonical、hreflang、结构化数据、图片属性、内链和锚点、301、404、私有页 noindex。分页样例保留 101 篇文章、100 条行程和 1 位人员，验证去重、重复页中止和不转发身份头 |

## 上线前仍需验证

- **P0 · 账户及交易开放前。** 在授权环境用不同身份核对真实验证码、第三方登录、邮箱归属、订单权限、分享可见范围和撤销。核实支付金额与币种、重复通知、续付、退款及对账。
- **P1 · 接收询单或推广商城前。** 从首页、完整定制、陪同和全套服务分别提交授权测试记录，核对入库、通知和客服接收。商城另验游客登录后的购物车合并、并发库存、优惠叠加、配送和履约。本组分别验证游客与会员购物车，样例刷新会恢复初始数据。
- **P2 · 设备与部署环境。** 未覆盖真机软键盘、系统日期弹层、读屏器、多语言启用后的切换、境外网络、全部 CDN 原图或真实收录。图片来自本地缓存，截图解码检查不能替代人工视觉验收。

## 本地复测

准备同一 Nuxt 生产包和 Python 3.10+、Playwright、Chromium、WebKit。在项目根目录运行[一键脚本](../../scripts/check-iswink-flow.py)。WebKit 单独安装时附加 `--webkit-path` 指向其 Playwright 浏览器目录。

```powershell
python -B -X utf8 scripts/check-iswink-flow.py `
    --server .cache/iswink-release-ready/.output/server/index.mjs `
    --snapshot .cache/release-flow/public-checked.json `
    --media .cache/release-flow/media
```

- 快照和图库保留在本机缓存。换机器后，JSON 用 `promotion/case-share/page`、`member/service-provider/public-page`、`promotion/mall-article-category/list/top` 作为键，值取对应公开列表的 `data`。本次前两项取第 1 页、每页 50 条，分类取 6 组，实际数量见 `public-checked-meta.json`。图库使用同名原图或 `地点-1600.webp`。可用 `--trip` 和 `--staff` 指定快照内存在的编号。
- 默认串行使用 127.0.0.1 的 3340–3348 端口。预览进程的 `NUXT_API_TARGET_URL` 和 `NUXT_PUBLIC_API_BASE_PROXY_PATH` 均指向当组本机样例服务。旅行和账户关闭商城入口，商城与促销开启。每次输出到 `.cache/release-flow/运行时间/`，可用 `--out` 指定独立目录。
- 本次于 17:00:30 至 17:04:01 并行跑完四个进程。逐行将表中参数和 `--out` 对应目录追加到上面的命令即可复测。表中目录相对 `.cache/release-flow/confirm/`。浏览器日志和页面证据按引擎分开，SSR 与分页只执行一次。

| 输出子目录 | 引擎、起始端口与分组 |
| --- | --- |
| `chromium/` | `--browsers chromium --base-port 3340 --groups travel account seo` |
| `webkit/` | `--browsers webkit --base-port 3320 --groups travel account` |
| `chromium-shop/` | `--browsers chromium --base-port 3310 --groups shop journeys` |
| `webkit-shop/` | `--browsers webkit --base-port 3300 --groups shop journeys` |
