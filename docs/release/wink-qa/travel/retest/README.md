# T02 定制目的地复测

首次失败见[原验收记录](../README.md)和[原预填截图](../trip-plan.jpg)。使用修正后的本地 SSR 前台，Chromium 148、1440 × 900、英语游客。每次从线路列表点击详情及定制，或从北京城市页点击定制。浏览器拦截全部写请求并检查字段。下列结果只判断浏览器发出的数据，未提交到服务器。

- [x] [北京线路 10](./single.jpg) 默认值为 Beijing，保留 routeId 10，提交 destinationId 24。行程说明可编辑。
- [x] [跨城线路 7](./multi.jpg) 默认值为 Chengdu, Chongqing，提交两个城市名称、routeId 7，无单一城市编号。
- [x] 北京线路 10 → [点选 Shanghai](./changeCity.jpg)，保留 routeId 10，destinationId 50。
- [x] 北京线路 10 → [自由填写](./freeText.jpg)，保留 routeId 10，提交去掉首尾空格后的 Beijing countryside，无 destinationId。
- [x] 北京城市页 → 正式定制 → 改选上海，提交 50，不沿用 24。
- [x] 北京城市页 → 正式定制 → 改自由文本，不提交城市编号。
- [x] 北京城市页 → 简短咨询 → 改选上海，提交 50。首次自动化在卡片移动时等待超时，按界面提示悬停暂停轮播后，实际点击成功。
- [x] 北京城市页 → 简短咨询 → 改自由文本，不提交城市编号。

[8 个场景的脱敏请求记录](./results.json)
