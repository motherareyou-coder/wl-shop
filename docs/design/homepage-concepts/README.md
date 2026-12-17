# iswink 英文首页设计参考

青碧漓江延伸版。[02A、02B 和原 02 并排预览](./refine/index.html?series=jade) · [电脑和手机首屏](./refine/jade-overview.jpg) · [比较细节与主图出处](./refine/JADE.md)

第三轮沿用项目原首页的栏目和业务入口。[对照原版，体验三种视觉与交互方案](./refine/index.html) · [查看电脑和手机首屏](./refine/overview.jpg) · [查看关键区域](./refine/details.jpg)

第二轮按电影感、在地生活、现代极简三个方向各做了两套。[打开六套首页对比](./compare.html) · [查看第二轮素材说明](./round2/README.md)

直接打开 [index.html](./index.html) 切换方案、查看手机布局。三个页面均可离线浏览，设计保存在 `docs`，不参与 Nuxt 的线上路由、站点地图和打包。此目录和正式网站之间没有数据同步。

| 首页 | 首屏优先回答的问题 | 可体验的内容 |
| --- | --- | --- |
| [A · 山水旅刊](./a.html) | 在中国可以怎样旅行？ | 手动换景，查看定制、单日陪同、全程陪同和精选线路 |
| [B · 路线探索](./b.html) | 我有几天，适合去哪里？ | 多条件筛选、路线收藏、按目的地查找半日或多日行程 |
| [C · 在地陪同](./c.html) | 当地人能和我一起做什么？ | 成都茶馆、北京胡同和上海街区的半日体验，延伸到私人行程 |

我建议用 C 建立品牌识别。先展示一次具体的相处，再让游客选择需要多少帮助。将 B 的路线筛选放在首屏之后，方便手里已有目的地和天数的人。商店只保留在导航和地方手作内容中。

这些交互只用于评估首页。收藏在本次打开期间有效。没有提交询价、生成订单、接入支付或更改账号。所有行程均为示例，商城展示内容为选题建议。正式上线时需用实际的行程、陪同和商品页面替换预览对话框。所有样稿都设置了 `noindex,nofollow`。

## 素材

现场风景使用项目已有的 iswink 图库，摄影署名按 [trip-photos.ts](../../../config/trip-photos.ts) 保留。字体使用本地 [Manrope](https://fontsource.org/fonts/manrope)、[Newsreader](https://fontsource.org/fonts/newsreader)、[Fraunces](https://fontsource.org/fonts/fraunces)、[Caveat](https://fontsource.org/fonts/caveat)，许可文件在 fonts 目录。

| 预览资源 | 摄影署名 |
| --- | --- |
| `beijing-forbidden-city.webp` | Ling Tang |
| `beijing-great-wall-mountains.webp` | Jamie Street |
| `beijing-hutong-red-lanterns.webp` | Markus Winkler |
| `beijing-temple-of-heaven.webp` | Victor He |
| `chengdu-panda-cubs.webp` | Pascal Müller |
| `chengdu-park-teahouse.webp` | Luc L |
| `china-high-speed-train.webp` | logojackmowo Yao |
| `chongqing-hongyadong-night.webp` | Jeslyn Xie |
| `guilin-karst-cliffs-li-river.webp` | Camillo Corsetti Antonini |
| `guilin-li-river-bend.webp` | Willian Justen de Vasconcellos |
| `jiangnan-wuzhen-canal-night.webp` | Calvin Wong |
| `shanghai-lujiazui-skyline-dusk.webp` | Freeman Zhou |
| `shanghai-wukang-road-lane-house.webp` | billow926 |
| `silk-road-crescent-lake-dunhuang.webp` | Yu Wang |
| `xian-terracotta-army-pit.webp` | Aaron Greenwood |
| `yangshuo-bamboo-raft-sunset.webp` | Joshua Earle |
| `yunnan-indigo-tie-dye.webp` | Jimmy Liu |
| `yunnan-lijiang-old-town.webp` | Joe Yu |
| `zhangjiajie-sandstone-pillars.webp` | Robynne O |

### C 版首图

[成都茶馆概念图](./media/chengdu-tea.webp) 由内置 ImageGen 生成。画面人物仅用于表达设计意图，不代表 iswink 的员工或顾客。正式网站可换成经授权的实拍照片。

<details><summary>生成提示词</summary>

Use case: photorealistic-natural. Unbranded feature photograph for an independent China travel magazine, an image asset only, not a web page. A real, intimate candid moment in a busy, charming, old outdoor Chengdu teahouse, authentic spring morning in Sichuan. Landscape 3:2, medium shot, at table level. Two adults sitting at the same small wooden tea table in bamboo chairs, waist up, relaxed mid-conversation. On the right a stylish local Chinese female host in her early thirties, lively face, short black hair tucked behind one ear, natural teeth, blue indigo cotton shirt with turned-up sleeves over an ivory tee, laughing warmly toward an international woman traveler on the left with light brown tied-back hair in a rust or burnt orange linen blouse, slightly turned towards the host, visible profile. They are peers, sharing a funny moment. A pair of white porcelain lidded Sichuan gaiwan tea cups on saucers on the table, a small dish of sunflower seeds, a green thermos. Natural relaxed hands. Keep the faces clear and entirely inside the central three quarters of the photo, neither face obscured or cropped, eyes one third of the way down from the top, a little open breathing space above them and a sense of place. Background of old dark wood beams, other patrons a little out of focus, rows of bamboo chairs and dappled green trees. Soft natural light falling across faces and the table, hints of sun through leaves. Warm muted film, subtle grain, deep greens, rich browns, earthy terracotta and indigo blue. Expert documentary travel photography, observed, sincere, unposed, contemporary, not glossy or over-retouched. No text, logos, watermarks, signage, flags, tourist props, uniforms or looking at camera.

</details>
