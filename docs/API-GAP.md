# 前后端接口对照表（旅行业务页面）

> 2026-10-04 二次修订 · 依据后端 swagger 实测（`http://122.190.56.101:6060/shop-server/v3/api-docs`，共 1480 个接口）
> 决策（已确认）：陪侍师走已有 **member/service-provider（服务人员管理）** 模块；其余缺口均为**加接口/加字段**，无新建模块
> 状态图例：✅ 已对接 ｜ 🔗 后端已有、前端未接 ｜ 📝 已有模块需加字段/参数 ｜ 🔧 admin 侧需同步

## 一、✅ 已对接（前端调 ↔ 后端有，无需动）

| 页面 | 功能 | 接口（app-api 前缀省略） |
|---|---|---|
| /custom、/full、首页定制表单 | 旅行诉求提交（匿名可提） | `POST travel/inquiry/create` |
| /companion | 随行诉求提交（需登录） | `POST travel/escort-inquiry/create` |
| 我的随行（my-travel escort tab） | 列表/详情 | `GET travel/escort-inquiry/my-page` `get` |
| 我的诉求（travel tab） | 列表/详情 | `GET travel/inquiry/my-list` `get` |
| 预订单（preorder） | 列表/详情/确认/取消 | `GET travel/pre-order/my-page` `get`；`PUT confirm` `cancel` |
| 正式订单（travel-order） | 列表/详情/取消/确认尾款 | `GET travel/order/my-page` `get`；`PUT cancel` `confirm-remaining` |
| 支付 | 发起支付 | `POST travel/payment/create` |
| 沟通记录 | 预订单沟通时间线 | `GET travel/communication-log/list-by-pre-order` |

> 上述全部经 `composables/useTravelApi.ts` 封装，详情页（user/travel|escort|preorder|travel-order/[id]）已在使用。

## 二、🔗 后端已有、前端未接（改前端即可）

| 页面 | 功能 | 接口 | 说明 / 前端改造点 |
|---|---|---|---|
| /case 案例库 | 案例列表/详情 | `GET promotion/case-share/page` `get` | 公开分页（可按 userId/topHome 筛），含 title/picUrl/富文本/images/introduction/浏览·点赞·分享数；**见 📝 缺分类字段** |
| /case 详情 | 点赞 / 浏览计数 / 分享计数 | `POST case-share/like`；`PUT add-browse-count` `add-share-count` | 直接可接（点赞需登录态） |
| /staff/[id] 朋友圈 | 动态发布/评论/点赞 | `member/moment` 全套：`create`（content+images≤4 张，与我们前端一致）、`comment`（**带 parentId 支持回复**）、`comment-page`、`like`/`unlike`、`my-page` | 字段完美匹配；**见 🆕 缺「按用户查他人动态」** |
| 首页 Banner | 轮播内容 | `GET promotion/banner/list` | 需运营先配 banner 数据；首页 AppTourBanner 当前静态双 slide |
| 目的地指南（首页 AppTourGuide） | 文章列表/详情 | `promotion/article/page` `get` `add-browse-count` + `article/comment` | 前端从静态/跳转改为拉文章列表 |
| /user/my-travel 旅行诉求页 | 认领游客时提交的诉求（2026-12-25 起，不再自动归集） | `GET travel/inquiry/claimable-list` 列出本人邮箱提交过、还没归属的需求；`POST travel/inquiry/claim`（body `{ ids }`）本人认领 | 登录后调用；旧的 `POST travel/inquiry/bind-email` 已停用，只返回成功、不再挂账号 |

## 三、📝 需补的接口/字段（无新建模块，全部落在已有模块上，按优先级）

### P0（页面核心功能被卡）

| # | 模块 | 需求 | 具体改动 |
|---|---|---|---|
| 1 | **member/service-provider**（服务人员管理，已确认走此模块） | 前台展示字段与筛选 | 现有：`public-page`（仅 baseLocation 筛选）/`public-get`/`apply`/admin CRUD+审核+上下架+排序；VO 现有 nickname/avatar/intro/skills/serviceTypes/baseLocation/lifePhotos。**需加**：① VO 字段 `role`（职位·年限）、`rating`、`orders`（或由关联订单统计）、`years`、`languages[]`、`specialties[]`、`cities[]`（多城市，baseLocation 仅单值）；② `public-page` 加筛选参数：serviceType/language/city/keyword；③ admin 保存接口同步上述字段（🔧 admin 编辑页加字段录入） |
| 2 | **member/moment** | 按服务人员查动态 | 现有 `my-page` 只查自己。**需加** `GET app-api/member/moment/page-by-user?userId=`（userId 即 service-provider.userId，动态与服务人员经 member 账号天然关联，无需新表）。评论接口已带 parentId，回复能力闭环 ✓ |
| 3 | **travel/inquiry** | 组合诉求结构化 | 加 `serviceType` 枚举（`custom`/`escort`/`full`）+ `endDate` 字段；admin 诉求列表加对应筛选列（🔧）。当前前端拼文本「【全套尊享】」（ISSUES F-04） |

### P1（影响列表页筛选/展示完整性）

| # | 模块 | 需求 | 具体改动 |
|---|---|---|---|
| 4 | **promotion/case-share** | 案例库分类与展示字段 | 加 `type`（场景枚举：business/family/romantic/culture/special/team）、`serviceType`（trip/assistant/full）、`days`、`people`、`budget` 字段；`page` 加 type/serviceType 查询参数；🔧 admin 案例编辑页加这些字段录入（admin 已有创建并审核/审核/上下架/积分配置接口） |
| 5 | 首页/各页数据带 | 统计数字 | `GET travel/stat/summary`（年限/人次/服务人员数/满意度）或并入运营配置；¥5,800 参考价同源 |
| 6 | 目的地精选 | /custom、/full 目的地照片卡 | `GET travel/destination/page`（名称/照片/天数/起价，zh/en 双语）；🔧 admin 加目的地管理录入页（若不愿加接口，可先用文章分类兜底） |

### P2（增强，可后置）

| # | 模块 | 需求 | 说明 |
|---|---|---|---|
| 7 | travel/inquiry、escort-inquiry | 指定服务人员下单 | 加 `preferStaffId`（= service-provider.id）；「预约 TA」按钮带参提交 |
| 8 | service-provider | 可约时段/排期 | 后续 `schedule` 体系（当前表单不指定人，后端派单） |
| 9 | member/moment | 游客评论拦截 | `moment/comment` 登录态校验确认（swagger 未标注，联调时验证） |

## 四、🔧 admin 后台管理功能盘点（第 4 点答复）

**结论：无需新增管理模块**——所有涉及的后台能力 swagger 里 admin-api 均已存在，要做的只是「已有模块加字段后的 admin 页面同步」和「确认对应管理页面是否已开发」：

| 管理功能 | admin 接口现状 | 需要做的事 |
|---|---|---|
| 服务人员管理 | ✅ CRUD/审核(audit)/上下架/排序/关联订单 全套已有 | P0-1 加字段后，admin 编辑/列表页**加字段录入与展示**；若 admin 前端页面未开发此模块，需按接口补页面 |
| 会员动态管理 | ✅ page/update/update-status(下架)/delete 已有 | P0-2 完成后即可管理服务人员动态；确认 admin 页面是否已开发 |
| 案例分享管理 | ✅ page/审核(audit)/创建并审核/CRUD/上下架/积分配置 已有 | P1-4 加分类字段后，admin 编辑页加录入；确认页面开发情况 |
| 文章/目的地指南 | ✅ article + article-category + 评论管理 全套已有 | 无需改 |
| Banner 管理 | ✅ banner 体系已有 | 配置首页轮播内容即可（运营动作） |
| 旅行诉求/随行诉求 | ✅ inquiry/escort-inquiry page/update/CRM 同步已有 | P0-3 加 serviceType 后列表加筛选列 |
| 数据带统计 | ⚠️ 无现成接口 | P1-5 若走接口需新增（含 admin 可编辑的配置） |

## 五、后台接口补完后的前端对接清单

| 前端页面 | 对接内容 | 依赖 |
|---|---|---|
| /staff 列表 | `service-provider/public-page` 替换 config/tour-staff（筛选参数映射：类别/语言/城市/搜索） | P0-1 |
| /staff/[id] | `public-get` 替换静态；朋友圈切 `moment/page-by-user` + `comment`/`comment-page`/`like`/`unlike`（本人态用 `create`/`my-page`） | P0-1、P0-2 |
| /companion、/full 团队区 | 同上 public-page（取前 4 位） | P0-1 |
| /case | `case-share/page`（含分类筛选）+ `get` + `like` + `add-browse-count`；详情评论区切 `case-share` 互动 | P1-4 |
| /full、/custom 提交 | inquiry 加 `serviceType`/`endDate` 后去掉文本拼接 | P0-3 |
| 首页 Banner/指南 | `banner/list`、`article/page` | 运营配置 |
| 数据带/目的地 | `stat/summary`、`destination/page` | P1-5、P1-6 |

1. 后端先行：#1 staff 体系 + #2 moment 按人查询（P0，前端已按此结构留好切换位）
2. 后端并行：#3 serviceType 枚举 + #4 case-share 分类字段（改动小）
3. 前端随即切换：case-share 接入 /case（含 like/browse）、moment 接入 /staff/[id]、staff 接入列表+详情
4. 最后收尾：banner/article/stat/destination（运营配置类）
