# 旅行攻略英文待审稿

[返回内容清单](../CONTENT.md) · 本文件只供审稿。分类、行程和文章各自编号，彼此独立。**不要用分类号或历史文章号覆盖任何记录。**

## 先补五个空分类描述

2026-12-19 匿名读取的分类树中，一级分类 20（Popular Destinations）下有五个 `description` 为空的子类。下列建议只改描述。执行前再按 `id + name` 核对，不覆盖已有文字。补描述后若仍无文章，该分类按空态处理。

| categoryId | name | description 待审 | 核对行程 ID |
| --- | --- | --- | --- |
| 46 | Guilin | Compare four or five days in Guilin and Yangshuo, with time for the Li River, village lanes and an optional night by the Longji rice terraces. | 11、20 |
| 47 | Zhangjiajie | Plan your walks in Zhangjiajie, decide how much time to spend on Tianmen Mountain and consider an evening by the river in Fenghuang. | 16 |
| 48 | Chongqing | Explore Chongqing’s riverside skyline, old streets and hotpot tables. Compare a city break with a family trip that also includes Chengdu. | 14、7 |
| 49 | Harbin | Sketch a winter trip to Harbin around Central Street, snow sculptures and evening ice displays. Check event dates before choosing your travel week. | 18 |
| 50 | Shanghai | Choose between a few days in Shanghai, a visit to the canals of Zhujiajiao and a longer trip by train from Beijing. | 17、5、21 |

## 交审规则

- 两篇均为新写的英文选线建议，依据本站示例行程。历史记录提及桂林草稿 61、上海草稿 62 和北京草稿 49。编辑在获准的工作区对照原文，选保留、合并或另存草稿，避免重复发表。
- 使用旅行攻略 `promotion/mall-article` 对应的内容管理模块，勿混入积分说明。正文仅取各自的 HTML 代码块。由真实撰稿或审定方确认 `author`，核实 `picUrl` 的使用权和实际画面，`createTime` 按实际记录生成。未提供这些字段前维持草稿，不预设 `isTop`。
- 正式标题由页面输出 H1，正文从段落和 H2 开始。[标题匹配](../../../config/destinations.ts) 按最早出现的目的地关联行程。送审后在预览中检查首页、所属父子分类、相关行程、正文和定制入口。正文不写死行程 URL。

## 选稿 A · 在桂林多住一晚怎么用

| 字段 | 建议 |
| --- | --- |
| categoryId | 46 · Guilin |
| title | Four or Five Days in Guilin and Yangshuo? |
| introduction | Compare two Guilin itineraries, decide whether to spend a night near the Longji rice terraces and plan a countryside day in Yangshuo around your group’s pace. |
| keyWords | Guilin itinerary, Yangshuo countryside, Li River, Longji rice terraces |
| 封面候选 | [目的地配置](../../../config/destinations.ts) 的 `guilin`。确认漓江航拍图及署名，沿用对应画面描述 |
| 预期关联 | 行程 11 与 20。特别核对水上项目、儿童限制和梯田住宿 |

```html
<p>Choosing between four and five days in Guilin and Yangshuo comes down to one question. Would you rather wake up near the Longji rice terraces or have another slow morning in the same room in Yangshuo? Both trips can include the Li River and a day in the countryside. The extra night changes how often you pack and where you start the journey home.</p>
<h2>What fits into four days?</h2>
<p>Use your arrival day to settle into Guilin. For the second day, ask about a Li River cruise to Yangshuo. Check where the boat leaves, how you get to the pier and where your bags will be when you arrive. If your group wants an evening out, leave the afternoon open until you know the boat schedule.</p>
<p>Save the third day for the countryside. A bike ride and a cooking class sound like a good pair, but you may enjoy one more if you have time to stop along the way. Pick the one you would miss most and treat the other as an option. A visit to Xingping on the last day depends on when you need to leave.</p>
<h2>When is Longji worth another night?</h2>
<p>Choose the longer route if spending an evening and a morning near the terraces is a highlight for your group. In this version, leave Yangshuo on day four and stay near Longji. Ask where the vehicle stops, how far the walk to the guesthouse is and whether there are steps between the room and the viewpoint.</p>
<p>If your return train or flight leaves early, ask for the journey time from the guesthouse to your departure point. You might prefer the shorter route with an extra night in Yangshuo. That gives you a second chance to take a ride or join a class if plans change.</p>
<h2>What to put in your enquiry</h2>
<p>Share your arrival and departure times, group size and preferred walking distance. For children, ask which activities fit their ages and what alternatives are available. Tell your planner whether you would change hotels for the terraces. That one choice helps them compare two routes that suit the same travel dates.</p>
```

## 选稿 B · 上海离开当天是否去朱家角

| 字段 | 建议 |
| --- | --- |
| categoryId | 50 · Shanghai |
| title | How to Fit Zhujiajiao into Three Days in Shanghai |
| introduction | Plan three days in Shanghai around the Bund, the old town and a visit to Zhujiajiao. Use your departure time to decide where the canal trip fits best. |
| keyWords | Shanghai itinerary, Zhujiajiao, the Bund, three days in Shanghai |
| 封面候选 | [目的地配置](../../../config/destinations.ts) 的 `shanghai`。确认梧桐街景及署名，沿用对应画面描述 |
| 预期关联 | 行程 17、5。行程 21 的标题先出现 Beijing，应按北京归类 |

```html
<p>A three-day Shanghai itinerary can include the Bund, the old town, the former French Concession and a visit to Zhujiajiao. Start with the moment you need to leave the city. A late train and an early flight lead to quite different plans for the canals.</p>
<h2>Keep the first walk close to the waterfront</h2>
<p>Pair the Bund with the old town on your first day. If you arrive in the morning, ask about a garden visit and leave room for lunch before walking along the river. If you arrive late, go straight to the waterfront and save the garden for another morning. Decide whether you want to see the skyline in daylight or stay until the buildings light up.</p>
<h2>Give the second day a clear purpose</h2>
<p>If you have a late departure on day three, you might spend day two exploring the former French Concession. Pick a gallery or a street you would like to see and plan the rest of the walk around it. Ask a local host to join you for one stretch if you are curious about the buildings or would like help choosing a place for lunch.</p>
<p>If your departure is early, use the middle day for Zhujiajiao instead. That gives you a morning by the canals without checking the clock for a train. Move the city walk to your final morning and choose a starting point near your hotel.</p>
<h2>Check the return journey before deciding</h2>
<p>For a canal trip on departure day, trace the whole journey. Where will your bags stay while you walk? Will you return to your hotel or continue to the station or airport? Which entrance are you aiming for? Ask for a suggested time to leave Zhujiajiao that allows for each of those stops.</p>
<p>Send your planner the name of the station or airport, departure time and the neighbourhood where you plan to stay. Include one thing you would happily skip. If the return journey looks tight, you can keep the canals on day two or give Shanghai another unhurried afternoon.</p>
```
