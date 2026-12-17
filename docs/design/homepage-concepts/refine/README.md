# iswink 英文首页 · 保留现有结构的三版设计

要看 02 的两套延伸设计，可打开[青碧漓江对比页](./index.html?series=jade)，或查看[两版的设计说明和主图记录](./JADE.md)。

[打开交互对比](./index.html)　[电脑和手机首屏](./overview.jpg)　[陪同横幅、定制表单、对话、团队和服务组合](./details.jpg)

在浏览器中直接打开 `index.html`。页面只使用本地的脚本、图片和字体。宽屏下点「三版并排」，再用「跳转栏目」让三版同时定位到同一模块。可独立滚动每版。切到单版后，点顶部编号可以在同一位置调整风格，保留这次查看时的输入和选择。并排窗口和单版窗口各自独立。

「原版截图」使用项目本地英文首页的[电脑](./media/old1440.webp)和[手机](./media/old390.webp)整页截图，仅供对照。原版的轮播、对话和表单在截图里不可操作。新方案可直接操作，支持窄屏触控、键盘和减少动画偏好。

| 视觉方案 | 首屏选择 | 下方怎么处理 |
| --- | --- | --- |
| [01 墨金长城](./home.html?skin=gold) | 全宽长城晨光，保留金色按钮，在右下角预告上海陪同服务 | 将深色集中在定制表单和保障区。用留白和分隔线组织服务内容。 |
| [02 青碧漓江](./home.html?skin=jade) | 明亮的漓江画面，两个业务用完整文字切换 | 用青绿色标识可点击项和选中状态。浅底卡片分组，问题与答案在宽屏分两栏展示。 |
| [03 朱砂山水](./home.html?skin=print) | 版画、朱砂色与编号切换，第二张展示北京胡同陪同 | 标题、人物拱框、路线细边框和步骤编号沿用同一组颜色和线条。 |

## 设计边界

对照 [Nuxt 首页](../../../../pages/index/index.vue)，保留 W 标志、导航、定制与陪同双横幅、三项优势、左文右表、行程示例、陪同对话、服务团队、服务组合、特色路线、定制步骤、服务保障、常见问题和页脚。商城仍按当前设置隐藏。原站攻略模块依赖已发布的文章，样稿沿用当前无独立攻略区的状态，导航和页脚仍有 Travel Tips 入口。

- 点击行程卡片可查看日程，用 Customize this itinerary 将路线和天数带入定制表单。已有的目的地和备注会保留。表单有原来的五个字段，必填项在本地校验。
- 切换陪同场景可重播对应的示例对话。选择团队成员可打开详情。服务组合区保留单独定制、单独陪同、一站式服务三个选项，步骤与按钮随选择更新。
- 手机上的行程、人物和特色路线均可横滑。点击轮播文字或预告、左右滑动或在轮播区域使用方向键可切换业务。自动播放默认关闭。
- 三版使用同一组示例内容，首屏文字根据画面调整。人物、职业、行程与对话仅用于评审，上线前需要换成真实且经过授权和核实的资料。
- 预览文件独立放在文档目录，设置了 `noindex,nofollow`。没有改正式前端、登录、后台或订购流程，不会发送表单、保存联系方式或创建订单。此处未评估真实搜索排名或询单转化。

## 素材记录

项目原有 [W 标志](../../../../public/brand/mark.svg) 和 [深底标志](../../../../public/brand/mark-on-dark.svg) 用于导航和页脚。已有图库、字体许可与成都茶馆、北京胡同人物示意图的出处见[第一轮](../README.md)和[第二轮](../round2/README.md)记录。Manrope、Newsreader、Fraunces、Inter Tight 字体均从本地载入。

以下三张目的地图片来自项目图库，摄影署名沿用 [trip-photos.ts](../../../../config/trip-photos.ts)。

| 文件 | 摄影 |
| --- | --- |
| [三亚](./media/sanya-palm-beach-boat.webp) | Conny Schneider |
| [布达拉宫](./media/tibet-lhasa-potala-palace.webp) | Wanghao SANG |
| [苏州园林](./media/jiangnan-suzhou-garden-pavilion.webp) | Sacha Canivet |

## 内置 ImageGen 生成记录

本次新增三张主视觉和一组概念人像，按页面用途保存为 WebP。以下保留原始英文提示词。图片供审美评估，不代表实景拍摄或真实团队身份。

### [wall.webp](./media/wall.webp)

Use case: photorealistic-natural. An exceptional large-format premium travel editorial photograph for the cover of an independent magazine. Ultra-wide horizontal 2.35:1 panoramic photograph, seamless edge to edge image. Aerial three-quarter view near Jinshanling of the Great Wall of China just after sunrise, a sinuous golden stone wall curling over a steep pine forest of deep evergreen hills in morning light. Thick receding blue-slate and warm champagne mountain ridges, morning valley mist, soft amber light catches the texture of stone battlements. One wonderfully clear, distinctive traditional grey stone watchtower on the RIGHT-third, at roughly 72 percent from left and 47 percent from top of image. The winding wall forms a beautiful strong S curve from bottom right to the right watchtower to the distant ridge centre. Most of the LEFT HALF is very quiet, darker layers of green shadowy hills without any detail fighting for attention. Upper fifth warm soft peach pale sky over misty mountains. Sun out of frame to the upper right. Soft, discerning color grade with honey and cool dark jade. Poetic serenity, restrained cinematic detail, atmospheric perspective, real photograph, strong composition, no tourists in foreground. No words, logos, type, signage, watermarks, graphics, design, no UI, no fake vignette or border.

### [river.webp](./media/river.webp)

Use case: photorealistic-natural. An ultra wide 2.35:1 panoramic fine art travel photograph on the Li River near Xingping, Guilin in spring. Magical luminous high-key MORNING with huge sculptural limestone karst peaks, emerald and celadon green wooded cliffs cascading down the RIGHT HALF into a jade river with beautiful turquoise reflections, layers of milky pale blue mountains in soft mist and powder blue sky. From water level, the tiny eye-catching accent is a single Chinese traveller on a slim bamboo raft, wearing a vivid tangerine orange jacket and straw hat, near x=74%, y=67%. Raft occupies 13% of image width. Distinct small wake, almost mirror water towards foreground. Leave the entire left 43% a very light-filled, pale, misty sky and bright silvery water with only the faintest suggestion of distant cliffs. The eye goes to the layers of enormous vertical green peaks on the right and the tiny orange accent. Crisp realistic textures, fresh lush foliage, bright airy daylight, modern sophisticated adventure travel publication, extraordinary authentic landscape photography. No manmade structures, no buildings, no text, no poster graphic, no watermarks, no border, no fake gradients, no typography, no words, not a painting.

### [scroll.webp](./media/scroll.webp)

Use case: illustration-story. Beautiful original sophisticated Chinese travel art on warm pale ivory rice paper for an upscale boutique travel brand. A horizontal 2.35:1 panoramic image of China inspired by the delicate ink drawings and bold color planes of vintage mid-century East Asian travel posters. Strict asymmetry. The LEFT 45% must be almost completely EMPTY warm off-white textured paper to be used for negative space later except a hint of pale foothills along the bottom. On the RIGHT: an exceptionally lovely majestic Chinese multi-level elegant historic pagoda with soaring tiled eaves on a cliff amongst windswept dark blue pine trees. The pagoda is at x=74%, y=47%. A bold, solid round vermilion red sun behind the roof in the warm sky. Small flock of fine ink birds. Layered mountain valleys fade into the distance with flowing clouds, a river below with one tiny traditional boat with a Chinese red sail. Limited palette of rich Prussian blue, muted deep teal, ink black, pale warm putty, golden cream and spicy cinnabar. Delicate stippled, finely carved linework, exquisitely printed woodcut textures and strong simple graphic silhouettes. Elegant contemporary gallery illustration with lots of quiet air, no gradients from a computer. Full bleed, no text whatsoever, no calligraphy, no logo, no seals, no symbols, no border, no web page, no typography, no letters.

### [people.webp](./media/people.webp)

Use case: photorealistic-natural. One square travel magazine photographic contact sheet consisting of EXACTLY four independent square color photos in an edge-to-edge 2x2 grid, all same size, no margins, no white lines, no captions, no borders. Each quadrant is a beautiful medium close editorial head and shoulders portrait of a different adult Chinese local travel guide OUTSIDE, from the chest upward. Composition in each square: centered, head is not cut off, leave some breathing room above, eyes just above center, visible shoulders. Warm open genuine smile, looking at camera. Top left: stylish 32 year old Chinese woman with straight long black hair and an ivory linen blazer, softly blurred traditional Chinese red timber buildings with green trees. Top right: a kind Chinese man 38 with dark swept-up hair, wire round glasses and a denim shirt against a softened old grey brick garden wall and branches. Bottom left: friendly outgoing 29 year old Chinese woman with a wavy short black bob in a cheerful burnt-orange cotton blouse, dappled sunlight and a park bokeh behind her. Bottom right: 40 year old Chinese man with a neat short haircut in a dark navy suit jacket open white shirt on a riverside against a soft focus modern Shanghai skyline. 4 separate photographic headshots, believable different personalities. Relaxed confident and kind, daylight and film warmth, fine natural skin, real texture and detail, location editorial, no uniform, no badges, no studio lighting. No text, overlays or watermark.
