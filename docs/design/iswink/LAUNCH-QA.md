# iswink 全站验收与上线清单

[首屏对照](./launch-reference.jpg) · [视觉基准](./README.md) · [旅行页](./TRAVEL-QA.md) · [账户与订单](./ACCOUNT-QA.md) · [商城与会员](./SHOP-QA.md)

2026-12-19 在 Windows 上完成本地 Nuxt 生产构建和浏览器测试。当前交付为英文站代码和离线截图，未部署、未发布后台记录，未运行真实交易。验收包解压后打开 `iswink-final/index.html`，切换分组、页面、浏览器和宽度。图中按钮不可操作。要验证真实交互，请使用下方本地测试命令。

## 建议验收顺序

| 入口 | 在哪一步作判断 |
| --- | --- |
| 旅行与攻略 → 首页、定制表单、当地陪同、全套服务 | 首次来访能否区分只做路线、只找陪同和两者结合。窄屏看看主要按钮和首屏照片是否都能看到 |
| 路线与活动 → 套餐总览、北京、云南 | 对照 5 天和 8 天两种节奏，检查每日建议、服务范围、额外需求及定制入口。行程可调整，最终价格和库存以业务确认为准 |
| 旅行与攻略 → 首次来华、报价对比、陪同选择指南 | 阅读真实正文，核对清单和下一步。图中「攻略列表 · 样例」「攻略详情 · 样例」单独展示后台有文章时的效果 |
| 账户与订单 → 我的旅行、询单、预订单、旅行订单 | 核对游客转入登录、绑定邮箱、查看进度、付款等待和重试等流程。截图内的身份和订单均为本地样例 |
| 商城与会员、路线与活动 → 促销 | 查看商品规格、无库存、拼团、秒杀、邀请助力、续付和售后。测试活动没有加入首页、站点地图或正式后台 |

## 后续团队复用

| 内容 | 维护入口 |
| --- | --- |
| 路线与询单 | [路线清单](../../../config/tour-packages.ts)、[英文文案](../../../locales/en-journeys.ts)、[总览](../../../pages/packages/index.vue)、[详情](../../../pages/packages/%5Bid%5D.vue)、[需求选项](../../../components/iw/JourneyRequest.vue)。旧数字 ID 永久跳转到对应英文地址。表单仅读取已知路线和选项，不把联系方式写入 URL |
| 行前内容 | [指南索引](../../../config/planning-guides.ts)、[英文正文](../../../locales/en-planning.ts)、[指南页](../../../pages/articles/planning/%5Bslug%5D.vue)、[卡片](../../../components/iw/PlanningCards.vue)。后台数字 ID 继续走原文章接口。首页优先显示后台文章，没有时显示行前指南。攻略总览保留两类内容。清单只留在当前页面 |
| 促销 | [活动列表](../../../components/iw/OfferDirectory.vue)、[活动时钟](../../../composables/useOfferClock.ts)、[邀请与助力](../../../components/iw/Bargain.vue)、[商品页](../../../pages/product/%5Bid%5D.vue)。沿用历史路径 `/bargin`。无时区的活动时间按北京时间解释。活动资格、订单、库存和应付金额必须由服务端再次校验 |
| 搜索 | [收录判断](../../../utils/travelIndex.ts)、[站点地图来源](../../../server/api/travel-sitemap.get.ts)、[SEO 配置](../../../config/seo.config.ts)、[元信息和结构化数据](../../../composables/useSEO.ts)。新增公开页面时同步更新站点地图、可点击内链及测试。主题继续使用 02A 组件和断点 |

## 本轮本地结果

- Chromium、WebKit 两个引擎各检查 67 个页面状态，其中旅行与攻略 14、路线与活动 15、账户与订单 17、商城与会员 21。状态数包含同一地址下的不同数据和登录状态。
- 每种状态检查宽度 320、390、720、721、834、1024、1025、1194、1440、1441、1920、1921，总计 1,608 次布局检查。390 × 844、834 × 1194、1194 × 834、1440 × 900 留存全页截图，共 536 张。视口模拟不等同于实体 iPad、手机或桌面 Safari。
- 验证首页轮播、菜单、问答展开、咨询校验与重试、陪同登录后返回、人员搜索、行程筛选、攻略分类、清单勾选与清空，以及六条行程展示、北京路线带入表单、无效参数忽略、活动场次、登录拦截、无库存、参团、分享链接、助力和订单复用。
- 账户与商城还测了注册与找回密码表单、无权限和失败重试、订单分页、支付等待和超时、访客购物车、地址校验、优惠券、提交订单参数、售后和评价。浏览器拦截写操作，付款、上传、发信、物流和客服均未真实执行。浏览器测试范围见[旅行](../../../scripts/check-iswink.py)、[账户](../../../scripts/check-iswink-account.py)、[商城与活动](../../../scripts/check-iswink-shop.py)。
- 本轮 43 个变更的 Vue 和 TypeScript 文件通过 ESLint。生产构建仍有旧 Sass、旧样式、字体引用和 robots 规则提示。保留对内部 API 的抓取限制，已独立核对服务端 HTML 与公开站点地图。未做全仓类型检查、读屏器或真实海外网络性能测试。

## 搜索验收

- 沿用生产配置的主地址 `https://www.iswink.com/en`。站点地图通过 `/robots.txt` 指向 `/sitemap_index.xml`，按英文站输出。租户和上游来自运行时配置。接口源缓存 5 分钟，站点地图缓存 1 小时，内容变化后可能延迟更新。
- 本机连接公开只读接口时，地图有 43 个地址。包含首页、3 个服务页、路线总览和 6 个详情、行程库和 20 个详情、人员列表和 6 个详情、攻略总览和 3 个原创指南。数字会随发布内容变化。
- [逐页检查](../../../scripts/check-iswink-launch.py)覆盖 HTTP 状态、单个 H1、标题层级、标题与描述、canonical、hreflang、Open Graph、图片尺寸及替代文字属性、JSON-LD 类型和站内路径与锚点。另查 301、404、禁止收录页面和品牌资源。两套数据均通过。未核验每张外部图片的授权、每条介绍的实际准确性或 Google 富媒体展示资格。
- 三篇本地样例文章中，一篇完整文章进入地图，总数增至 44。其余两篇正文过短，详情保留 noindex。300 个可见字符是项目防止占位内容发布的规则。新增内容后也要核对列表接口是否提供正文。分页回归另用 103 条模拟文章记录，确认跨页去重、重复分页中止、空简介排除和不转发访客凭据。
- 商城仍按原项目暂停公开推广，账户、分享、购物和促销页保留 noindex。页面访问权限仍需服务端校验。搜索引擎需要能读取 noindex 标签，详见 [Google 关于 noindex 的说明](https://developers.google.com/search/docs/crawling-indexing/block-indexing)。

## 部署与上线条件

1. 在目标系统依据项目锁文件安装依赖，核对生产环境的 SSR、域名、租户、API、图片源、货币、站点名称和分析配置。构建和运行环境应一致，尤其是 `NUXT_API_TARGET_URL`，代理目标在构建时读取，地图源也会读取运行时值。现有上游使用 HTTP 地址，发布前核实内网边界或换成可信 HTTPS 上游。运行 `pnpm build:prod`，再用 `node .output/server/index.mjs` 启动。不要直接把本机 Windows 的 sharp 二进制复制到 Linux。
2. 部署端配置 `iswink.com` 和 `www.iswink.com` 的 DNS、HTTPS 证书和单向重定向，规范到 HTTPS 的 www 地址并保留路径与查询。核验首页、无效地址、站点地图、缓存清理、CDN 图片和境外访问。缓存不要跨访客共享登录态页面。
3. 发布前复核目的地描述、人员介绍和授权、合作机构与年限等经营数据、咨询邮箱与实际接待范围。首页含概念插画，核实使用权。核对隐私告知、服务条款、退订和取消规则。使用授权测试环境验证真实询单入库、通知和客服处理。
4. 开放账户或交易前，联调登录、验证码、第三方回调、邮箱归属、订单越权防护和分享可见范围。旅行付款、商城收银台、币种、回调、退款、重复扣款防护、促销库存和履约均需独立验收。商城入口默认关闭。正式商品与交易验收完成后，在 Nuxt 运行环境设 `NUXT_PUBLIC_SHOP_ENTRY_ENABLED=true` 并重启服务。按[商城入口验收](./SHOP-QA.md)复核首页、移动菜单、页脚、商品详情和购物车。
5. 上线后在 Google Search Console 验证域名，提交站点地图，检查首页、三个服务页和代表性路线、指南的索引与规范地址。提交地图不保证收录，见 [Google 的站点地图说明](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)。记录移动端和桌面端实际性能，按国家、设备、非品牌查询和着陆页跟踪曝光、点击、排名与有效询单。优先看 `private China tours`、`custom China itinerary`、`local host in China` 和各目的地天数词。每 28 天对照上一周期，用真实询单问题更新页面。前五名需要按具体词和市场在上线后验证。

## 本地复测

使用 Python 3、Playwright、Chromium、WebKit 和上面生成的 Nuxt 生产包。另开终端分别启动三个样例服务。

```powershell
python -B scripts/iswink-guide-fixture.py --port 3306 --preview 3307 --source 3310
python -B scripts/iswink_account_fixture.py
python -B scripts/iswink_shop_fixture.py
```

在四个独立终端中分别运行 Nuxt。每个终端设置 `$env:HOST = '127.0.0.1'` 和对应的 `$env:PORT`。公开预览使用生产构建的默认 API。样例预览还需把 `$env:NUXT_API_TARGET_URL` 设为表中上游，把 `$env:NUXT_PUBLIC_API_BASE_PROXY_PATH` 设为该上游加 `/app-api`。再运行 `node .output/server/index.mjs`。

| 预览 | PORT | 样例上游 |
| --- | --- | --- |
| 公开只读 | 3310 | 使用默认值 |
| 后台攻略样例 | 3307 | http://127.0.0.1:3306 |
| 账户样例 | 3295 | http://127.0.0.1:3294 |
| 商城与促销样例 | 3297 | http://127.0.0.1:3296 |

以下命令在仓库根目录运行。使用现有公开行程和人员编号，数据下线时可替换示例里的 11 和 1。脚本只对本机预览发起检查，公开站的服务端渲染仍会读取配置的上游。

```powershell
$review = '.cache/iswink-launch'
python -B scripts/check-iswink-launch.py --port 3310
python -B scripts/check-iswink-launch.py --port 3307 --sample-guides --out "$review/fixtures.json"
python -B scripts/check-iswink-sitemap.py
foreach ($engine in @('chromium', 'webkit')) {
    python -B scripts/check-iswink.py --browser $engine --url http://127.0.0.1:3310 --sample-url http://127.0.0.1:3307 --trip 11 --staff 1 --out "$review/travel"
    python -B scripts/check-iswink-account.py --browser $engine --out "$review/account"
    python -B scripts/check-iswink-account.py --browser $engine --out "$review/account" --actions
    python -B scripts/check-iswink-account.py --browser $engine --out "$review/account" --companion
    python -B scripts/check-iswink-shop.py --browser $engine --out "$review/shop"
    python -B scripts/check-iswink-shop.py --browser $engine --out "$review/shop" --actions
    python -B scripts/check-iswink-shop.py --browser $engine --out "$review/journeys" --journeys
    python -B scripts/check-iswink-shop.py --browser $engine --out "$review/journeys" --journeys --actions
}
python -B scripts/package-iswink-review.py --source $review --out "$review/iswink-final"
```

打包脚本只复制四组截图、品牌字标和 HTML，生成同名 ZIP。复测前请用新的输出目录，避免上轮中断遗留文件影响结果。
