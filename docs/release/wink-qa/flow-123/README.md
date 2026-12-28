# 旅行验收证据

[验收报告](../../TRAVEL-FLOW-QA.md) · [流程图](../../TRAVEL-FLOWS.html) · [接口逐项结果](./api/README.md) · [数据库只读快照](./api/readback.json)

## 页面

| 范围 | 证据 |
| --- | --- |
| 公开页面和会员页面 | [公开 23 项](./public.txt) · [会员 17 项](./member.txt) · [订单复测](./member_final.txt) |
| 页面跳转、异常提交 | [双端主路径](./navigation.txt) · [联想、键盘与失败重试](./lastux.txt) |
| 筛选尺寸与跨引擎 | [18 种宽度](./select-results-layout.txt) · [双引擎](./select-results-cross.txt) |
| 日期 | [手机定制](./chromium-custom-390.png) · [平板组合](./webkit-full-834.png) |
| 下拉选项 | [手机线路](./chromium-case-picker-390.png) · [平板攻略](./chromium-articles-picker-834.png) · [桌面地陪](./chromium-staff-picker-1440.png) |
| 自由填写及联想 | [桌面首页](./home-combo-1440.jpg) · [手机定制](./custom-combo-390.jpg) |
| 表单 | [私家定制](./custom-1440.jpg) · [组合](./full-768.jpg) · [地陪](./companion-1024.jpg) |
| 登录后操作 | [申请](./apply-390.jpg) · [地陪回复](./moment-reply.jpg) · [行程更新](./timeline.jpg) |
| 付款和履约 | [旅行社凭证](./receipt.jpg) · [支付回执](./returned.jpg) · [已付地陪单](./host-paid.jpg) · [驳回重报](./balance-again.jpg) · [尾款通过](./balance-paid.jpg) |
| 完整记录 | [浏览器实际操作](./browser.txt) · [服务端断言](./api/checks.jsonl) · [复测结果](./api/results.json) |

截图为验收数据，各轮界面改动按当时状态保留。公开页矩阵中的旧分享地址曾触发 401。后续已改为访客不发起订单读取，且本人可在订单页分享预览后的文字，见浏览器记录。矩阵中的 PASS 仅代表各尺寸布局、图片与加载检查。BLOCK 记录浏览时拦截的写请求。真实创建与更新结果单独记录。