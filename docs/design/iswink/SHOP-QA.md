# 商城与会员页验收

[八个首屏对照](./shop-reference.jpg) · [视觉规范](./README.md) · [Vue 样板与验收](./IMPLEMENTATION.md) · [账户与订单](./ACCOUNT-QA.md)

2026-12-18 在本机运行 Nuxt 生产包，沿用 02A 主题、品牌资源、旅行导航和英文路由。预览里的旅行画作、库存、会员、地址、金额、订单和物流均来自[本地只读样例](../../../scripts/iswink_shop_fixture.py)。正式页面读取原有接口，未向生产环境写入或发布内容。

## 首页进入商城

2026-12-19 增补[首页入口样板](./shop-entry.jpg)。导航、移动菜单、页脚和首页的 Explore the shop 使用原 `/en/product-list`。精选卡片进入 `/en/product/:id`。规格选择、购物车、登录回跳、结算、支付结果和订单都复用原有页面与接口。

- 运行时配置 `NUXT_PUBLIC_SHOP_ENTRY_ENABLED=true` 打开上述入口。默认关闭，首页不请求商品。该开关只影响展示，原路由的权限和搜索设置保持原样。
- [AppTourShopEntry](../../../pages/index/components/tour/AppTourShopEntry.vue) 读取商品列表前 12 条，按原顺序展示至多 4 件有库存、名称、图片和有效价格的商品。可选字段 `originCity` 缺失时省略产地。无可用商品或请求失败时首页省略整段，导航仍可到原列表。正式页面没有本地商品、账号或支付配置。
- Chromium 和 WebKit 各检查 320、390、720、721、834、1024、1025、1100、1194、1199、1200、1280、1440、1441、1920、1921 px。复查菜单打开、关闭、Escape 焦点返回、横滑按钮、导航换行、页脚与四张卡片的目标。另测入口开关、空库存、缺图、缺价和商品接口失败时的首页 SSR。
- 独立本地样例验证 390、834、1194、1440 px 完整购买路径。选择 100 g 龙井两件，刷新后登录，数量保持两件。改为一件，58 美元减 5 美元券和 1 美元积分，加 4 美元配送费，结算和模拟订单均为 56 美元。另测同款不同规格分别加购并合并，勾选一种下单，另一种保留。所有写请求只进入本机内存。真实支付、库存、物流与实体设备仍需单独验收。
- 下方仓库脚本使用三件原有样例商品。`--actions` 会按开关检查入口显隐、SSR、导航、精选卡与原商品页，再执行原商城回归。独立样例中的交易金额仅供本轮人工对照。

## 后续页面从哪些文件开始

| 用途 | 样板与约定 |
| --- | --- |
| 商品列表、详情 | [列表](../../../pages/product-list/index.vue) · [详情](../../../pages/product/%5Bid%5D.vue)。用 IwShopGrid、IwProductCard、IwProductOptions 和 IwQuantity 显示商品、可用规格和数量。筛选条件与分页存入路由。详情页保留服务端商品检查、结构化信息及分析事件 |
| 购物车、结算 | [购物车](../../../pages/user/cart/index.vue) · [结算](../../../pages/user/checkout/index.vue)。共用 IwBasketLine、IwShopTotals、CouponDialog 和[试算逻辑](../../../pages/user/cart/utils.ts)。宽屏分栏，窄屏先展示商品或地址，再展示费用和行动按钮。IwShopSupport 打开原客服窗口 |
| 地址、优惠券、会员记录 | [地址列表](../../../pages/user/checkout/components/AddressList.vue) · [地址表单](../../../pages/user/checkout/components/AddressForm.vue) · [钱包](../../../pages/user/wallet/index.vue)。使用 IwCoupon、IwClaimCoupon、IwRecords、IwLedger 和 [useShopPage](../../../composables/useShopRecords.ts)。区分加载、错误、无数据和筛选无结果 |
| 售后与评价 | [订单入口](../../../pages/user/orderview/%5Bid%5D.vue) · [提交表单](../../../components/iw/OrderFeedback.vue)。通过订单编号重新读取订单及商品，核对当前状态。旧入口只从本地缓存恢复编号。图片预览由 IwShopPhotos 管理，撤销操作用 IwShopConfirm 确认 |

## 页面和状态

[浏览器检查脚本](../../../scripts/check-iswink-shop.py) 覆盖 19 条路由的 21 个页面状态。下表省略英文前缀 `/en`。

| 范围 | 路径 | 状态数 |
| --- | --- | --- |
| 商城、商品、领券 | `/product-list`、`/product/78`、`/coupon` | 3 |
| 购物车和付款 | `/user/cart` 的游客空车和登录态，`/user/checkout` 的新订单和原单续付，`/user/card-payment?orderId=52`、`/user/review/51` | 6 |
| 地址、收藏、优惠券 | `/user/address`、`/user/favorite`、`/user/coupon` | 3 |
| 钱包和会员权益 | `/user/wallet`、`/user/points`、`/user/level`、`/user/signin`、`/user/combination` | 5 |
| 退货、售后详情、申请和评价 | `/user/aftersale`、`/user/aftersaleview/101`、`/user/aftersale/apply?item=53&orderId=53`、`/user/orderview/review/53?orderId=53` | 4 |

- Chromium、WebKit 各测 390 × 844、834 × 1194、1194 × 834、1440 × 900。另测 320、720、721、1024、1025、1441、1920、1921 像素宽度。504 组布局检查通过，核对标题、导航、表单、主要控件和页面横向溢出。
- 检查 SSR 单一主标题、样例内容、正文图片、会员路由 noindex、浏览器脚本异常和水合不一致。离线对照支持切换引擎、设备、页面和原始尺寸，168 张全页截图逐一解码，核对宽度和路径，压缩包校验通过。
- 单独请求本地 `/en/product/999` 和 `/en/product/unknown`，均返回 HTTP 404。商品列表、示例商品详情、领券页仍按 [SEO 配置](../../../config/seo.config.ts) 输出 `noindex, nofollow`，规范地址沿用 `https://www.iswink.com`。待正式选品、库存和履约确定后再评估商城收录，账户、结算和售后页保持私有。

## 两种引擎均已模拟的交互

| 范围 | 操作与断言 |
| --- | --- |
| 商品 | 搜索无结果、清空条件、价格排序、选择规格、调整数量、无库存、商品收藏与取消、领券。游客为同一商品添加两种尺寸并独立调整数量 |
| 购物车 | 登录后加购、勾选、改数量、选券、取消与确认删除、直达和刷新。手机端打开客服弹窗并用 Escape 关闭，客服入口不再盖住选券按钮 |
| 地址 | 空表单校验、国家与地区联动、新增、编辑、设置默认和删除，核对地区编号与电话区号 |
| 结算 | 切换地址、积分、备注和支付方式，检查订单商品、地址和优惠券字段。原单付款不重新下单。服务端只返回模拟渠道时禁用支付。下单成功但发起支付失败时，只提供已创建订单入口 |
| 售后 | 订单进入退货页、查看无效入口、选择原因、照片添加与移除、模拟上传、提交申请、填写退货运单、撤销申请。验证匿名评价的两项评分和返回订单的路径 |
| 会员 | 移除收藏、已使用优惠券空态、钱包收支、无效与有效日期区间、积分筛选、签到后禁用重复提交、拼团筛选空态 |

浏览器写请求由 Playwright 在本机拦截并核对方法、参数或页面响应。客服连接也在本地模拟，不发送消息。只读样例不会保存操作，刷新后仍返回初始数据。

登录中间件的改动也用[上一批账户脚本](../../../scripts/check-iswink-account.py)的 `--actions` 回归。两种引擎均通过登录和找回密码、设置、旅行询单与订单、商城订单筛选与物流、收货、删除、退出和原支付单超时重试。本次新增或修改的 50 个 Vue 与 TypeScript 文件、两份 Markdown 已通过 ESLint。

## 复测方法

按[构建说明](./IMPLEMENTATION.md)生成生产包。准备 Python 3.10 以上、支持 WebSocket 拦截的 Playwright 及 Chromium、WebKit。在项目根目录开三个 PowerShell 终端。先启动本地只读接口。

```powershell
python -B scripts/iswink_shop_fixture.py
```

在第二个终端启动独立预览，进程环境变量只用于本地验收。

```powershell
$env:NUXT_PUBLIC_API_BASE_PROXY_PATH = 'http://127.0.0.1:3296/app-api'
$env:NUXT_PUBLIC_SHOP_ENTRY_ENABLED = 'true'
$env:HOST = '127.0.0.1'
$env:PORT = '3297'
node .output/server/index.mjs
```

在第三个终端跑布局和交互检查，脚本会先验证预览的接口地址。完成后打开 `.cache/iswink-shop/index.html`，也可用 `--out` 指定其他输出目录。

```powershell
foreach ($engine in @('chromium','webkit')) {
    python -B scripts/check-iswink-shop.py --browser $engine
    python -B scripts/check-iswink-shop.py --browser $engine --actions
}
```

## 发布前还需核实

- 生产页面没有注入样例数据。需用业务方确认的正式商品、运费、库存、配送范围、价格、条款和退货规则联调。未验证真实访客购物车合并、并发库存、促销组合、跨境运费、全部地址层级或长商品名。
- 旧银行卡页没有提交接口，本轮保留旧链接并引导到原单结算，不采集卡号。正式包仅展示后台已启用且前端支持的渠道。真实收银台、金额与币种、支付回调、防重复扣款、退款到账和订单权限需单独联调。
- 未实际下单、上传文件、发送客服消息或办理物流。未覆盖实体手机、实体平板、读屏器、全仓类型检查和 Google 收录。
- 本机生产构建使用隔离输出目录和 Windows 依赖。部署到其他平台需在目标环境重建。构建仍有旧砍价页面、旅行套餐重复属性及旧版样式告警。本轮只检查改动范围的 ESLint，未全仓格式化。
