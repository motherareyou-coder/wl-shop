# 线路、攻略和页面文案核对底稿

2026-12-24 · [数据迁移与维护清单](./DATA.md) · [改造范围](./ROLLOUT.md)

本表只用于比对迁移前后的差异。旧编号来自仓库记录。标题、天数、状态、分类、价格和授权以切换前后台导出的最新记录为准。**没有连接数据库，没有写入关联。禁止用本表回填正文或覆盖运营修改。**

## 示例行程

[交付记录](../../../release/README.md)列出 33 条示例行程。原有 20 条取自[旧核对表](../../../release/content/trips.csv)的识别名和天数，新疆 13 条取自[合作线路入库记录](../../../release/content/partner-routes.md)的逐条编号。后者的分组合计与逐条记录有出入，按唯一编号计数，样板 22 只算一次。旧表仍含已删除的 23–28，排除这 6 条，保留旧地址跳转。

这些记录先归入待核对的线路，不能作为真实客户案例。右列是依据目的地提出的**编辑复核建议**，只提示对读哪些文章。要核对最新正文中的停留城市、主题、适用人群和日程。跨城路线按各段匹配，不能把部分重合说成行程相同。空项保留，等有对应内容再关联。

| 旧案例 ID | 线路识别名 | 天数 | 建议对读的攻略编号 |
| ---: | --- | ---: | --- |
| 2 | Silk Road | 12 | 67 |
| 3 | Yunnan | 8 | 66 |
| 4 | Tibet | 10 | 51 |
| 5 | Shanghai and Zhujiajiao | 5 | 62 |
| 6 | Jiangnan Water Towns | 6 | 69 |
| 7 | Chengdu and Chongqing | 5 | 50、63 |
| 8 | Sanya and Wanning | 7 | 68 |
| 9 | Beijing and Tianjin | 4 | 49 |
| 10 | Beijing | 5 | 49、54 |
| 11 | Guilin and Yangshuo | 4 | 61 |
| 12 | Xi’an | 3 | 53 |
| 13 | Xi’an and Huashan | 4 | 53 |
| 14 | Chongqing | 3 | 63 |
| 15 | Chengdu | 3 | 50 |
| 16 | Zhangjiajie and Fenghuang | 4 | 64 |
| 17 | Shanghai | 3 | 62 |
| 18 | Harbin | 4 | 65 |
| 19 | Yunnan via Shaxi | 7 | 66 |
| 20 | Guilin family trip | 5 | 61 |
| 21 | Beijing to Shanghai | 6 | 49、62 |
| 22 | Xinjiang in Winter · Kanas, Hemu and Sayram Lake | 9 | — |
| 9003 | Xinjiang in Winter · Kanas, Hemu and Sayram Lake | 8 | — |
| 9004 | Xinjiang in Winter · Hemu, Baihaba and Sayram Lake | 8 | — |
| 9005 | Altay in Winter · Kanas, Hemu and Baihaba | 6 | — |
| 9006 | Ili Valley in Winter · Sayram Lake and Nalati | 8 | — |
| 9007 | Altay in Autumn · Hemu, Kanas and Baihaba | 6 | — |
| 9008 | Xinjiang · Kanas and Hemu | 7 | — |
| 9009 | Sayram Lake and the Ili Valley | 8 | — |
| 9010 | Southern Xinjiang · Kuqa, Kashgar and the Pamir | 9 | — |
| 9011 | Turpan Day Trip from Urumqi | 1 | — |
| 9012 | Heavenly Lake Day Trip from Urumqi | 1 | — |
| 9013 | Kanas, Sayram Lake and the Ili Valley | 10 | — |
| 9014 | Koktokay, Kanas, Sayram Lake and the Ili Valley | 10 | — |

例如，7 号行程跨成都和重庆，可以从攻略 50 和 63 分别核对两地内容。15 号只涉及成都，需再看是否适合亲子读者。22 与 9003 都写喀纳斯、禾木和赛里木湖，但天数不同，不能按标题去重。9011 和 9012 为一日行程，不能因天数小于二而被迁移程序丢弃。

## 旅行攻略

[运营核对记录 C 组](../../../ops-review-checklist.md)记载 46–72 共 27 篇已审核开启。46–69 取工作识别名，70–72 取[原静态页地址标识](../../../../config/legacy-content.ts)。文章号与分类号、旧案例号分开。保留正文最新修订、主分类和原入口，检查文中指向线路的链接，通用攻略可以不绑定具体城市。

| 旅行文章 ID | 识别名或旧地址标识 | 建议核对的旧案例 ID |
| ---: | --- | ---: |
| 46 | 行前准备 | — |
| 47 | 交通 | — |
| 48 | 支付 | — |
| 49 | 北京 5 天 | 9、10、21 |
| 50 | 成都亲子 | 7、15 |
| 51 | 西藏初访 | 4 |
| 52 | 礼仪与小费 | — |
| 53 | 西安 3 天 | 12、13 |
| 54 | 长城怎么去 | 10 |
| 55 | 最佳旅行时间 | — |
| 56 | 上网与 eSIM | — |
| 57 | 酒店 | — |
| 58 | 带孩子游中国 | — |
| 59 | 过敏与特殊饮食 | — |
| 60 | 摄影 | — |
| 61 | 桂林阳朔 4 天 | 11、20 |
| 62 | 上海 3 天 | 5、17、21 |
| 63 | 重庆 3 天 | 7、14 |
| 64 | 张家界 | 16 |
| 65 | 哈尔滨冰雪节 | 18 |
| 66 | 云南 8 天 | 3、19 |
| 67 | 丝路 | 2 |
| 68 | 三亚与海南 | 8 |
| 69 | 江南水乡 6 天 | 6 |
| 70 | first-trip-to-china | — |
| 71 | compare-private-china-tour-quotes | — |
| 72 | when-to-book-a-local-host | — |

## 页面文案与品牌

按后端仓库 `sql/mysql/content_backend.sql` 的页面文案初始化语句统计，130 个不同标识。此处是**初始化范围**，实际条数、启停状态和修改后的值需要从管理端重新核对。已执行过的脚本不重跑。

| 场景 | 初始标识数 | 首次整理 |
| --- | ---: | --- |
| 首页 `home` | 56 | 清理新布局已取消的展示位，保留旧版本可回退。核对优势和服务承诺 |
| 私人定制 `custom` | 18 | 核对流程、回复方式与联系账号 |
| 地陪 `companion` | 25 | 核对审核、陪同范围和保障说明 |
| 联合服务 `full` | 19 | 区分旅行社、平台各自的服务和费用 |
| 起价 `price` | 12 | 11 个带金额的展示标识、1 条估价说明。按服务、人数与计价单位核实是否同价 |

- `iw.why` 与 `tour.customPage.planTitle` 涉及旧品牌，核实当前内容后将展示名改为 wink。`tour.customPage.wechat` 在初始值中含实际联络账号，不能随品牌批量替换。检查管理员恢复默认值后是否会重新显示旧品牌。
- [语言包](../../../../locales/en.ts)在 `iw.price` 中也保存了起价。`host`、`hostShort`、`homeHost` 和 `full`、`fullShort`、`homeFull` 分别有多种显示形式。同一计价条件只维护一份金额，各位置使用相应格式。仅凭金额相同不能合并不同服务。
- [现有读取逻辑](../../../../composables/useSiteContent.ts)在停用、缺失或请求失败时可能重新展示本地业务值。改造验收须覆盖后台改价、停用、恢复、断网及服务端直出页面，检查价格、币种、适用人数与说明是否同步。
