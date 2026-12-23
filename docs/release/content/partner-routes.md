# 合作品牌线路清洗台账（念想旅行 · 新疆）

2026-12-22。合作方是微信公众号「念想旅行」（`gh_e53989881d01`，海报上署名念想国际旅行），产品线在合集「新疆」（`album_id=3521355426392555520`）里。本文记录数据来源、清洗规则、归并结果和入库情况，供审核和后续批次使用。待确认项统一记在[运营确认清单](../../ops-review-checklist.md) H 组。

## 来源与范围

| 项目 | 说明 |
| --- | --- |
| 合集总量 | 310 篇，2024-03-05 至 2026-10-29 |
| 采用范围 | **最近 60 篇**（2026-08-18 至 2026-10-29），更早的历史版本不采用（负责人 2026-12-22 决定） |
| 文章结构 | 固定模板，正文只是逐日描述；行程亮点、行程速览（每日车程/里程/用餐/住宿）、服务标准、费用包含与不含都在图片里，需要逐张读取 |
| 报价 | 文章不含团费，只有门票区间价格表（如禾木+喀纳斯冬季联票 100、赛里木湖自驾票 105、魔鬼城 42 + 区间车 20） |
| 销售形态 | 全部是 2–6 人拼团；同一常路线有「1+1 头等舱 / 头等舱 / 商务舱 / 豪华版 / 越野版」等车型等级版本，路线相同 |

## 清洗规则

1. **只取最近 60 篇**。
2. **车型等级版本合并**：标题只差「1+1 / 头等舱 / 商务舱 / 豪华版 / 越野版」且逐日过夜点相同的，算同一条线路，取发布时间最新的一篇为源。
3. **季节分开**：同一产品名的冬季版、夏季版、秋季版路线不同，各自成一条。
4. **同路线反向不重复**：A 线/B 线只是方向相反、过夜点相同时，只保留一篇。
5. **改写成 iswink 口径**：不出现拼团、轮流换座、小团、赠送项目（跟车视频、旅拍、泼水成冰道具）等合作方销售话术；统一写成私人定制（一辆车、一个司机，只属于客人一行人，无购物点，路线可调）。示例行程在页面上自动带 `Sample Itinerary` 标记和预算口径说明。
6. **SEO**：标题用「目的地 · 亮点关键词 · N 天」格式，控制在 60 字符内；摘要 150–160 字符（页面取前 160 作 meta description）；正文是语义化 HTML（首段定义线路 → 逐日 h3 → Good to know），关键事实用明确陈述句；全部英文，不出现中文。
7. **预算**：合作方没有公开团费，站上写 `Est. from CNY … for two` 估算，待负责人给真实报价（清单 H-4）。
8. **照片**：取合作方文章里的纯风景原图（不带文字海报、不带有可识别人物的照片、无水印），重新压成两档存到自家存储，署名 `Nianxiang Travel`，来源记原文链接。

## 60 篇归并结果

编号是合集里的序号（0 为最新）。"做"= 建议做成示例行程；"并"= 并入某条；"不做"= 不单独成篇。

| 组 | 线路 | 文章编号 | 处理 | 拟用标题 |
| --- | --- | --- | --- | --- |
| A | 冬季 · 双湖 9 天（S21 沙漠高速进，布尔津 — 喀纳斯三湾 — 禾木 2 晚 — 魔鬼城 — 赛里木湖） | 2 | **做（样板，已入库 #22）** | Xinjiang in Winter · Kanas, Hemu and Sayram Lake · 9 Days |
| B | 冬季 · 双湖 8 天（阿勒泰进，禾木 2 晚，喀纳斯三湾，克拉玛依，赛里木湖） | 0、1、3、4、5、6、24 | 做，源取 #6（10-27） | Xinjiang in Winter · Kanas, Hemu and Sayram Lake · 8 Days |
| C | 冬季 · 双湖白哈巴版 8 天（禾木 — 喀纳斯 — 白哈巴 — 中哈大峡谷 — 赛里木湖） | 8、10 | 做，源取 #8（10-26） | Xinjiang in Winter · Hemu, Baihaba and Sayram Lake · 8 Days |
| D | 冬季 · 阿勒泰 6 天（阿进阿出：白哈巴 — 喀纳斯/禾木 — 将军山夜滑） | 9、22 | 做，源取 #9（10-26） | Altay in Winter · Kanas, Hemu and Baihaba · 6 Days |
| E | 冬季 · 伊犁 8 天（赛里木湖 — 伊宁六星街 — 库尔德宁 — 那拉提温泉/滑雪 — 独山子大峡谷） | 7 | 做 | Ili Valley in Winter · Sayram Lake and Nalati Grassland · 8 Days |
| F | 秋季 · 阿勒泰 6 天（阿进阿出：禾木 — 喀纳斯三湾 — 白哈巴 — 五彩滩） | 39、40 | 做，源取 #40（A 线，08-31） | Altay in Autumn · Hemu, Kanas and Baihaba · 6 Days |
| G | 喀禾 7 天（阿勒泰 — 禾木 — 喀纳斯 — 乌尔禾白杨河大峡谷） | 51、52 | 做，源取 #52（08-19） | Xinjiang · Kanas and Hemu · 7 Days |
| H | 伊犁 8 天（夏季：赛里木湖 — 伊昭公路 — 特克斯/昭苏 — 库尔德宁 — 那拉提 — 独库公路） | 42–47、55、56 | 做，源取 #47（08-20）；43/45/46 同路线，42/44 多昭苏一站 | Sayram Lake and the Ili Valley · 8 Days |
| I | 喀伊 10 天（双湖 + 库尔德宁 + 那拉提 + 独库公路） | 53、54 | 做，源取 #54（08-18） | Kanas, Sayram Lake and the Ili Valley · 10 Days |
| J | 指点疆山 10 天（天山天池 — 可可托海 — 阿勒泰 — 禾木/喀纳斯 — 赛里木湖 — 伊宁 — 那拉提） | 27、28、29 | 做，源取 #29（09-18） | Koktokay, Kanas, Sayram Lake and the Ili Valley · 10 Days |
| K | 南疆 9 天（库尔勒 — 轮台胡杨林 — 库车 — 温宿大峡谷 — 和田 — 喀什 — 塔县/白沙湖/盘龙古道） | 33、34、49、50 | 做，源取 #50（A 线乌进喀出，08-19）；B 线为反向 | Southern Xinjiang · Kuqa, Hotan, Kashgar and the Pamir · 9 Days |
| L | 吐鲁番全景一日（坎儿井 — 交河故城 — 火焰山 — 葡萄沟） | 38 | 待定：原文是「地接联盟大团」，要改成私人一日游口径需负责人点头（清单 H-10） | Turpan Day Trip from Urumqi |
| M | 天山天池一日 | 37 | 同上 | Heavenly Lake Day Trip from Urumqi |
| — | 童话双湖 蓝调版 / 喀纳斯版 / 白哈巴版、遇见双湖 7/8 天、遇见白哈巴、童话阿勒泰冬季 7 天 | 12、13、14、15、16、17、18、19、20、21、23、25、35、36、48、58、59 | 并入 A/B/C/D 同走廊的线路，不单独成篇（其中 15–19、36、48 是秋季版，差别只在酒店、车型或多住一晚喀纳斯；以后要出秋季版再从这些文章取） | — |
| — | 一揽疆山 9 天 | 26、30、31、32 | 并入 J（J 多天池和可可托海两站） | — |
| — | 遇见伊犁 7/8 天、遇见赛湖、童话哈茵、童话伊犁趣游版 | 43、44、55、56、57 | 并入 H（同一条伊犁环线，站点顺序略有出入） | — |

合计：**拟做 11 条多日线路 + 2 条一日游待定**。

## 样板篇入库记录

| 项目 | 值 |
| --- | --- |
| 示例行程 | `promotion_case_share` id **22**，标题 `Xinjiang in Winter · Kanas, Hemu and Sayram Lake · 9 Days`，`type=special`、`service_type=trip`、`days=9`、`people=2–6 travellers`、`budget=Est. from CNY 28,000 for two`，`user_id=0`、`order_id=0`（页面显示为 Sample Itinerary） |
| 目的地分类 | `promotion_mall_article_category` id **51** `Xinjiang`，挂在 Popular Destinations（20）下，sort 14，缩略图用喀纳斯月亮湾 800 图 |
| 照片 | `trips/xinjiang-kanas-moon-bay-winter`、`xinjiang-hemu-village-winter-dusk`、`xinjiang-urho-ghost-city-winter-sunset`、`xinjiang-sayram-lake-winter-road`、`xinjiang-sayram-lake-ice-shore`、`xinjiang-sayram-lake-winter-swan`（各 `-1600` / `-800` 两档，原图 1080 宽） |
| 代码改动 | `config/destinations.ts`（目的地数组加 `xinjiang` 及照片行，等于撤回清单 G-3）、`config/trip-photos.ts`（12 行照片说明与署名）。未提交 git |
| 源文件 | `%TEMP%\wl-content\trips_batch4a.mjs`、`image-manifest-partner.mjs`；脚本 `%TEMP%\wl-scripts\content_publish4.mjs`、`partner_images.mjs`、`partner_upload.mjs`、`content-insert-4.sql`（已执行的一份）。临时目录，可能被清理 |
| 撤回 | 删除行程：`UPDATE promotion_case_share SET deleted=b'1' WHERE id=22;`；删除分类：后台分类管理删除 #51；配置：`git checkout config/destinations.ts config/trip-photos.ts`；图片 12 个文件在对象存储 `trips/xinjiang-*` 下 |

## 验证记录（2026-12-22，本地 dev server，只读）

- 详情页 `/en/case/22`：桌面 1440 与手机 390 均 HTTP 200；唯一 h1 = 标题；`<title>` 66 字符（标题 57 + 品牌后缀）；meta description 160 字符；11–12 张图全部加载、全部有 alt；无中文残留；无横向溢出；无控制台报错。
- 行程列表 `/en/case`：桌面/手机均正常，新行程排在最新位。
- 导航 Popular Destinations：分类列表末尾出现 Xinjiang；悬停 Xinjiang 时右侧显示行程 #22 的缩略图卡（带 `Sample Itinerary` 小字）。
- 定制页 `/custom`：目的地轮播第 14 张为新疆卡（9-Day Trip / Desert routes · Tianshan hidden gems / 起价），桌面和手机上图片、文案都完整。
- 全套服务页 `/full`：代码里固定只显示北京、成都、西安、云南四个目的地，新疆不在其中，本次改动对它无影响。
- 过程中后端 `122.190.56.101:6060` 整体返回过约 20 分钟的 502（17:30 前后起，数据库正常），重启后补完了上面三处截图。
