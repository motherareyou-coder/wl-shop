# wink 英文站技术 SEO 实测与修复验收

> 下文保留 2026-12-29 修复前的复现条件。T01–T12 的处理、92 个页面复测结果和待办见[2026-12-30 三端记录](./SEO-USD-QA.md)。

**2026-12-29 · 本地 Nuxt 生产构建 · 公开旅行内容 · 对照版本 `17b5e3b`**

**可以承接英语旅行搜索。首次开放抓取前，优先解决两种故障行为。** 线路服务临时不可用时，站点地图会少 34 项并继续返回成功。攻略接口临时不可用时，攻略目录仍以可索引的正常页返回。这两种信号都容易让搜索引擎把临时故障当作网站的长期变化。建议先修故障处理，再统一重复网址和内容标记。正常页面已有服务端正文、链接、规范网址和动态地图，可在现有架构上改。

以下优先级是本项目建议。P0 在公开抓取前复测，P1 在首发迭代解决，P2 用首月数据确定投入。本文记录诊断和验收条件，未改动应用、生产数据或域名配置。发布和经营放行另见[年度执行计划](./SEO-GEO-PLAN.md)。

## 样本与结论边界

- 使用本地生产构建，按默认租户 1 的访客数据读取并重放。正常扫描含地图内 90 条和额外 70 条路径或变体，另测 17 组旧链接与局部接口故障。不同轮次有重叠，未累加。故障仅在本地代理模拟。
- Chromium 覆盖 390 × 844、834 × 1194、1194 × 834、1440 × 980。抽查首页、四个目录与攻略 49，经过线路 10、带线路预填的定制页再返回。标题、canonical 和 robots 随导航更新。四组测试共拦截 12 次 PUT，未提交咨询、登录或支付。外部图片用本地资源占位，仅检查布局和加载属性。
- 以下“可索引”只说明本地 HTML 与响应头没有禁止收录。未部署正式页面，无法判断生产 CDN、真实图片速度、搜索引擎所选规范页、实际收录、排名、用户体验或 AI 引用。旧域名占位响应不计为这版 Nuxt 的错误。

| 正常场景 | 实测结果 | 能说明什么 |
|---|---|---|
| 地图与状态 | `robots.txt` 指向 `/sitemap_index.xml`，子图 `/__sitemap__/en-US.xml` 展开 90 条不重复地址。10 个核心页面、14 个目的地、33 条线路、27 篇攻略、6 个地陪档案。90/90 返回 200 | 现有地图能覆盖这批内容。没有发现账户、订单或筛选参数入图。90 是当日样本，发布时应与已批准清单比对 |
| 服务端 HTML | 90/90 各有一个非空 H1，标题和描述各 90 个不同值。标准路径 canonical 和 og:url 均一致，含 en、en-US 和 x-default | 规范入口基础完整。另测的别名仍有问题，见 T03 |
| 内链可达性 | 从 `/en` 沿正文的 `a[href]` 遍历，按路径合并参数和片段后，首页 1 页、一步 22 页、两步 67 页 | 在这批规范路径中未发现孤页。搜索爬虫是否实际访问要看日志 |
| 结构化数据 | 90 页 JSON-LD 均能解析，含 60 个 Article、6 个 ProfilePage、3 个 Service。首页 FAQ 的 5 组回答可见 | 语法正确。日期、署名和面包屑仍需核实。未据此推断富结果资格 |
| 详情错误处理 | 分别模拟对应核心接口失败，`/en/trips/10`、`/en/articles/49`、`/en/staff/2`、`/en/destinations/beijing-24` 均返回 503。另测不存在的记录有正常 404 | 详情页已有可复用的故障处理。列表、文案和地图需要补齐 |

## P0 · 临时故障的响应

### T01　避免缓存不完整的站点地图

**复现**　在同一批内容下，正常子图有 90 项。新起本地进程，仅让 `promotion/travel-catalog/trip-page` 返回 503。首次请求英文子图仍返回 200，仅 56 项，少了 `/en/case` 和全部 33 条线路。恢复上游后立即复读，仍为 200、56 项。未等待完整缓存周期，不能据此断定线上会持续整小时，也没有证据表明搜索引擎已经删页。

**定位**　[地图源](../../server/api/travel-sitemap.get.ts#L35)在分页失败时保留部分结果，异常或业务错误可返回空数组。内部缓存 300 秒并支持后台更新，[Nuxt 地图配置](../../nuxt.config.ts#L113)的子图响应另有 `s-maxage=3600, stale-while-revalidate`。两层都可能把故障结果当成功结果。

**改法与放行条件**

1. 每个目录区分“完整成功且为空”“成功有数据”“失败或缺页”。校验业务码、分页总量、重复页与超时。生成全量快照后再整体替换，按站点、租户、语言隔离。记录失败目录、总量变化和最近成功时间。
2. 有可用的最近完整快照时，在明确时限内回退。冷启动失败且无快照时，返回不可缓存的 503，可带 `Retry-After`。同时检查地图源、子图和 CDN，不能让外层重新包装成残缺的 200。
3. 用同一批数据分别测冷启动、已有缓存、第 2 页失败、恢复后刷新。新快照完整时才发布。再做一次真实下架的隔离测试，确保经确认的撤稿能主动失效并且旧缓存不会恢复该条。**不要硬编码最少 90 条。**

### T02　让页面状态表达内容是否可用

| 仅在本地使该依赖失败 | 实测 | 建议验收 |
|---|---|---|
| `mall-article/page` | `/en/articles` 仍为 200、index，丢失正常攻略列表 | [攻略列表](../../pages/articles/index.vue)按数据状态判断。主内容确实不可用且无完整回退时返回短暂 503。有效的真实空目录另走空态规则 |
| 线路、地陪、城市各自的目录接口 | `/en/case`、`/en/staff`、`/en/destinations` 各为 200、noindex | 区分读取失败与真实清空。失败时复用详情的临时错误语义，恢复后无需人工改 robots |
| `site-text/list` | `/en` 与 `/en/custom` 仍为 200、index，标题均缩为 `wink` | [文案读取](../../composables/useSiteContent.ts#L180)保留经过审核的分页面标题和说明。服务主体、联系方式或承诺无法确认时不展示未经确认的替代值 |
| `discover` | 北京页仍为 200，扩展内容减少 | 城市介绍仍完整时可保留 200。另查[动态详情](../../pages/stories/%5Bid%5D.vue)把读取失败当成查无记录的风险。缺少有效公开动态样本，这一项仅为代码风险 |

回归组合包括正常、有记录但可选模块失败、主内容不可用、真实无记录、恢复五种状态。避免长期 5xx。参考 [Google 对 HTTP 状态的处理](https://developers.google.com/search/docs/crawling-indexing/http-network-errors)。

## P1 · 规范网址、索引控制与内容可信度

| 编号 | 已复现或已核对的现象 | 改动位置与验收标准 |
|---|---|---|
| **T03 网址别名** | `/en/articles/049`、`/en/trips/010`、`/en/staff/0002` 都返回 200、允许索引，且把带零路径声明为规范页。`/en/TrIps/10` 的 canonical 已纠正，但 og:url、Article 和末级面包屑保留原写法 | [详情 ID](../../composables/failDetailPage.ts#L5)、[i18n 页面头](../../app.vue#L13)和 [SEO 元数据](../../composables/useSEO.ts#L202)共用规范路径。仅对已知路由及有效 ID 在服务端一次 301/308 到正式页。保留合法查询及回跳，勿对任意 slug 强制小写。终点的 canonical、语言链接、og:url、结构化数据、面包屑和地图同址。[Google 规范化指南](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) |
| **T04 迁移链接** | 15 篇攻略中有 23 处旧链接，指向 17 个 `/en/case/{id}`。这 17 个地址都 302 到相应的 `/en/trips/{id}`，带 `?lang=en` 时也能带过去 | 运营先备份原文，按实测映射逐项直连终点。确认永久迁移后仅对[已迁移的 ID](../../pages/case/%5Bid%5D.vue#L19)改为 301/308。保留 `/en/case` 列表和真实案例。复扫旧内链归零，历史外链一跳到 200，无循环。[跳转指南](https://developers.google.com/search/docs/crawling-indexing/301-redirects) |
| **T05 筛选页** | `/en/case?days=999`、`?style=unknown` 和 `/en/staff?city=Nowhere` 无匹配，仍为 200、index，canonical 指向未筛选列表。`/en/articles?categoryId=99999` 则为 200、noindex | [线路](../../pages/case/index.vue#L30)和[地陪](../../pages/staff/index.vue#L11)要判断筛选后的结果。非法或无结果的筛选组合返回真实 404，保留清除条件入口。合法有结果但无独立搜索价值的组合按策略 noindex。仅跟踪参数与 `/en/custom?journey=10` 等业务预填保留可用，规范到主路径。[筛选导航指南](https://developers.google.com/crawling/docs/faceted-navigation) |
| **T06 robots 冲突** | `/en/login`、`/en/product-list`、`/en/stories` 空目录和部分 404 等，HTML 指定 noindex，HTTP 的 X-Robots-Tag 却为 index, follow | [全局入口](../../app.vue)、[索引规则](../../config/seo.config.ts)与[错误页](../../error.vue)共用决策，删除冲突头或输出同一策略。分别用 GET 看原始头、HTML 和客户端切换。Google 采用较严格指令，当前冲突不能证明这些页面已收录。私有数据始终由权限保护。[robots 规则](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) |
| **T07 攻略日期与署名** | 27/27 篇攻略有可见日期，Article 全部缺 datePublished 和 dateModified。33/33 条线路两日期相同，正文未见标记中的团队署名 | [攻略转换](../../composables/useGuideApi.ts#L96)已输出 ISO 时间，[文章页](../../pages/articles/%5Bid%5D.vue#L93)传给 [toIsoDate](../../composables/useSEO.ts#L54)后又拼接了时间后缀。测试带 Z、时区偏移、秒、毫秒、北京时间文本和无效值。发布时间按真实值输出，未知修改时间留空，实质更新才改 lastmod。真实作者和页面署名一致。日期属于推荐项，缺失不等于无法收录。[Article](https://developers.google.com/search/docs/appearance/structured-data/article) · [lastmod](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) |
| **T08 面包屑与公开入口** | 首页 BreadcrumbList 仅一项。88/90 页首项链接是会跳转的域名根路径。`/en/help` 与 `/en/how-it-works` 均有页脚入口、200 且允许收录，但未入图 | [首页](../../pages/index/index.vue#L22)去掉单项结构化面包屑，其他页面至少两级，英文首页直达 `/en`。服务与帮助页经内容审核后决定是否入图，未入图不等于无法收录。[面包屑要求](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) |

## P2 · 首月工程与经营复查

| 编号 | 证据 | 执行动作 |
|---|---|---|
| T09 图片和负载 | 正文 552 张 img 均有 alt 属性。13 条线路中 90 张富文本图片缺 width 或 height。四个目录首屏可见图在四种尺寸下均有懒加载。HTML 未压缩中位数约 186 KiB | [富文本图片](../../composables/useRichTextPhotos.ts#L44)从素材元数据保留真实宽高或预留宽高比。装饰图允许空 alt。接真实 CDN 后测 LCP 元素再改加载优先级，避免全站抢载。检查 Nuxt 数据中是否携带非必要长正文。当前未测得真实 CLS 或 LCP |
| T10 区分线路与扩容 | 线路 22、9003 的标题各有天数，H1 均为 “Xinjiang in Winter Kanas, Hemu and Sayram Lake”。[攻略目录](../../composables/useGuideApi.ts#L187)默认首批 100 篇 | [线路标题](../../components/iw/JourneyDetail.vue#L43)保留能区分行程的天数或体验差异。相同 H1 本身不证明重复内容。第 101 篇前实现 SSR 分页，每页自指规范地址，链接可跟随，不靠点击加载 |
| T11 机构和计价口径 | 网页与作者中同时出现 wink 和 iswink。33 条线路的目录数据标 USD，页面估价使用 `$`，如线路 10 的双人起价。`/llms.txt` 却称线路展示价均为 CNY | 按 G03 在公开前确认品牌、签约主体、展示币种、正式报价和结算规则。同步可见说明、[站点说明文件](../../server/routes/llms.txt.get.ts)、结构化数据与客服答复。允许估价和结算用不同币种，清楚说明适用场景。首月复查问答与引用是否准确 |
| T12 归因和自动化 | [咨询逻辑](../../composables/useTripConsultation.ts)已有提交来源页，尚不能完整还原首次来源。现有[发布检查](../../scripts/check-iswink-launch.py#L96)和[地图检查](../../scripts/check-iswink-sitemap.py#L32)仍有旧路线和旧数据口径 | 更新用例适配动态地图、旅行目录、旧链接映射和故障场景。按获准范围记录首次落地页、可识别渠道、提交入口、需求去重键和客服结果。上线后按 28 天批次核对自然搜索与 AI 引荐的有效需求、报价和成交 |

## 如何复验

1. **无需公网**　在隔离环境运行生产 SSR。以同一时间的发布清单对照地图，校验每条 GET 的状态、响应头、规范链接、标题、正文、语言以及 JSON-LD 字段。分别运行 T01、T02 的故障和恢复步骤。不要在生产接口制造故障。
2. **有外部 HTTPS 预览地址即可**　从目标市场查证书、跳转、缓存、压缩、图片、真实资源加载和移动端实验室性能。预览域保留访问控制，防止误收录。预览不能替代正式域名的爬虫测试。
3. **正式开放当天**　确认裸域、www、HTTP、HTTPS 和深链接，检查最终响应没有遗留全站 noindex 或验证页。读生产 robots 声明的地图，用 Google Search Console 和 Bing Webmaster Tools 核代表 URL，核对搜索机器人和获准 AI 搜索爬虫的边缘日志。无需为此开放后台、账户、订单或支付。
4. **第 7、14、28 天**　跟踪已收录数、所选规范页、排除原因、非品牌展示和点击、AI 引用及实际有效询单。真实用户性能需要足够流量。没有数据记为未知，避免把首月目标写成已经取得的结果。具体角色、首批页面与经营复盘见[年度计划](./SEO-GEO-PLAN.md)。

