# iswink 品牌标识

## 现在用的是哪一版（2026-12-16 定稿）

**「线路 w」+ 墨线渐变到金 + 亮金圆点**。用户 2026-12-16 明确说"「线路 w」+ 墨线渐变到金 就此定稿"，同日确认"导航栏不要带小号 iswink"。以后不要再主动提议更换图形或配色；用户自己提出时，再按下面的办法改。

- **图形**：一条等粗的圆头折线画出字母 w，终点一颗圆点（到达目的地）。用户 12-16 指明要回到这一版的图形（截图圈出了 12-15 对比稿里"默认：墨线渐变到金 + 亮金点"那一行的导航栏）
- **配色**（`ink-to-gold`）：浅色底上是墨色 `#191919` 的线，最后一段变成金色 `#A16207`，终点圆点是亮金 `#D3A03A`。深色底上（深色主题的浏览器标签栏、分享图）墨线换成浅色线 `#FBF9F6`，线尾是 `#C48A1A`
- **大小**：导航栏 23.1px（屏幕宽 1441px 起 26.4px），登录页 40px。原来是 28 / 32px，用户嫌大，先出了缩小 10% / 12.5% / 15% 的对比图，最后定在缩小 17.5%（28 / 32 × 0.825）；对比图见 `nav-size.png`
- **导航栏和登录页只放图形，不带小号 iswink**（用户 12-15："不太喜欢 iswink 全部展示，显得很突兀"；12-16 确认不要在图形旁边带小号名字）
- **浏览器标签页图标是透明底的**（用户 12-16 要求 `favicon.ico` 背景透明，原来带深色圆角块）。透明底在深色主题的标签栏上墨线会看不清，所以另有一个矢量版 `favicon.svg`，深色主题下自动换成浅色线。验证图见 `favicon-proof.png`
- **手机主屏图标是同一个图形垫在白底上**（用户 12-16 要求去掉深色底、在 iOS 上尽量和标签页图标一致）。iOS 不支持透明底，透明处会变成黑色，所以垫一块纯白的不透明底；圆角由 iOS 自己裁
- **备选，没有选用，留在组件里**：手写的 w（`handwritten`，12-15 按用户"w 的形态太工整……应该突出自由，或者带行走的元素"改出来的，12-16 用户又指明要线路 w）；橙粉紫三板（`apricot`、`terracotta`、`dusk`，12-16 用户先要求换成旧标志的橙、粉、紫色系并选了板 2，同日改回墨线渐变到金；对比稿见 `proposal.png`）
- 带名字的完整版（图形 + 小号 iswink）只用在分享图和给搜索引擎的 `logo.png` 上

## logo 只在一个地方定：`components/BrandLogo/`

站上所有用到 logo 的地方都引用这一个组件，对外用的成品文件也由它生成。以后调整 logo 只动这个目录，别的文件不用跟：

| 想改什么 | 改哪里 |
|---|---|
| 用哪种图形、哪套颜色 | `components/BrandLogo/brand-mark.json`：`defaultShape` 是全站默认的图形（`route` 或 `handwritten`），`defaultVariant` 是默认配色，`palettes` 是配色表。深浅底颜色相同的配色只写 `stops` 和 `dot`；不同的（像墨线渐变到金，深色底上要换成浅色线）分 `light`、`dark` 两份写 |
| 图形的形状 | `components/BrandLogo/shape.mjs`：两种图形各有一段"可调参数"。线路 w 是折线经过的 5 个点、线宽、圆点半径；手写 w 是 5 个关键点、倾角、线宽 |
| 显示多大 | `components/BrandLogo/index.vue` 最下面的样式：线路 w 在导航栏 23.1px（屏幕宽 1441px 起 26.4px），手写 w 同比例（29.7px / 33px），登录页都是 40px |

| 文件 | 作用 |
|---|---|
| `components/BrandLogo/index.vue` | 组件本体。导航栏写 `<BrandLogo />`，登录页写 `<BrandLogo size="lg" />`；放在深色底上时写 `<BrandLogo on-dark />`（用配色表的 `dark` 那组）。用到的页面不要再另外改它的高度 |
| `components/BrandLogo/brand-mark.json` | 默认图形、配色表和默认配色，每套配色带一句中文说明 |
| `components/BrandLogo/shape.mjs` | 两种图形的定义。每种都给出外框、渐变范围、终点圆点和线本身 |
| `scripts/build-brand-assets.mjs` | 按上面三份数据生成成品。手动运行是 `pnpm brand`；每条构建命令（`build`、`build:local`、`build:dev`、`build:prod`、`generate`）开头也会自动跑一次，内容没变的文件不会被重写。图形名或配色表写得不对会在这里报错停下 |
| `assets/brand/` | 生成成品用的素材：分享图底图 `og-background.jpg`、文字轮廓 `text-outlines.json` |

生成的成品都在 `public/` 下，不要手改——改了下次构建会被覆盖：

| 文件 | 用在哪 |
|---|---|
| `favicon.ico`、`favicon-16x16.png`、`favicon-32x32.png`、`favicon.svg` | 浏览器标签页图标（`nuxt.config.ts` 的 `app.head.link`）：透明底、只有图形，图形占画布宽 86%，用配色表的 `light`。`favicon.svg` 是矢量版，浏览器是深色主题时自动换成 `dark` 那组，Chrome / Edge / Firefox 会优先用它；其余浏览器用 ICO 和 PNG |
| `apple-touch-icon.png` | 手机主屏图标：同一个图形垫在白底上（一整块不透明的方形，圆角由 iOS 自己裁），用配色表的 `light`。iOS 不支持透明底，透明的地方会变成黑色 |
| `logo.png`、`logo.svg` | 给搜索引擎看的 logo（`.env` 里 `NUXT_SITE_LOGO` 指向 `logo.png`）。白底上，用配色表的 `light` |
| `images/og-default.jpg` | 分享图（`.env` 里 `NUXT_DEFAULT_OG_IMAGE`）。暗色照片上，用配色表的 `dark` |
| `brand/mark.svg`、`brand/mark-on-dark.svg`、`brand/mark-512.png` | 可直接取用的图形文件：透明底矢量图（浅色底用 / 深色底用）、512px 的深色圆角图标 |

## 图形是怎么画出来的

线路 w：

- 折线经过 5 个点：(13, 30) → (31, 72) → (50, 47) → (69, 72) → (86, 30)，即起笔、第一个谷底、中间的峰、第二个谷底、收笔
- 线是等粗的（14），两头是圆头，转角是圆的
- 终点圆点（半径 13）画在最后一个点上
- 外框是线和圆点实际占到的范围：`6 17 93 62`（宽高比 1.5）
- 颜色沿着这条线从左到右铺开：前 60% 是墨色，到线尾变成金色；圆点单独上色。所以不管显示多大，颜色落在线上的位置都一样

手写的 w（备选）：5 个关键点连成一条平滑曲线，整体前倾 6°；沿中心线算出一条有粗细的笔画（向下粗、向上细、弯处更细、首尾收尖），得到一条闭合的轮廓路径（约 1700 个字符）整块填色。

其它：

- 小图标：浏览器标签页图标和手机主屏图标是同一个图形、占宽 86%（标签页图标透明底，主屏图标垫白底）；512px 图标是圆角 24% 的深色方块（`#24201C`），图形占宽 66%
- 带名字的 logo：图形高 96，右边留 44 的间距，放一个小号的 iswink；放进 1200 × 400 的白底图里给搜索引擎用

## 怎么改

1. **换图形**：改 `components/BrandLogo/brand-mark.json` 的 `defaultShape`（`route` 线路 w / `handwritten` 手写 w）
2. **换颜色 / 加一套配色**：改同一个文件里的 `defaultVariant` 或 `palettes`
3. **改形状**：改 `components/BrandLogo/shape.mjs` 里对应那一种图形的可调参数
4. **改大小**：改 `components/BrandLogo/index.vue` 最下面的样式
5. **出成品**：保存后页面上的图形立即跟着变（本地开发 `pnpm dev` 也是）；浏览器图标、分享图在下一次构建时自动重做，想马上看就运行 `pnpm brand`
6. **只是对比几种图形或配色**：用环境变量启动同一份构建，就能在另一个端口看到另一种（`NUXT_PUBLIC_LOGO_SHAPE=handwritten`、`NUXT_PUBLIC_LOGO_VARIANT=terracotta`，例如 `PORT=3101 NUXT_PUBLIC_LOGO_SHAPE=handwritten node .output/server/index.mjs`）。它只切换页面上的图形，浏览器图标和分享图仍是默认的

改浏览器标签页的图标后，浏览器会缓存旧图标几天，看不到变化是正常的。

## 改分享图上的文字或底图

- 文字轮廓（`assets/brand/text-outlines.json`）是按站内字体 MiSans 预先转成的路径，所以生成图片不依赖机器上装了什么字体。要改分享图上的文字（现在是 "Private China trips," / "planned around you"）或带名字 logo 上的字，需要重新导出这份文件：找一个临时目录装 `fontkit`（这台机器的 npm 默认装到全局，所以要带 `--global=false`），照 `tools/proof.mjs` 里的 `textSvg` 和 `tools/lib.mjs` 里的 `wordSvg` 生成
- 底图 `assets/brand/og-background.jpg` 是长城照片裁成 1200 × 630、左侧和底部压暗后的成品；换照片就换这个文件

## 这个目录里有什么

| 文件 | 用途 |
|---|---|
| `proposal.png` | 对比稿（12-16）：橙粉紫色系下三版更柔和的配色，每版都有页面截图（用的是手写的 w）。用户当天先选了板 2，之后改回墨线渐变到金 |
| `nav-size.png` | 对比图（12-16）：导航栏图形原来的大小和缩小 10% / 12.5% / 15% / 17.5% 四档，都是页面实际截图，各带放大图，另有宽屏和手机端"原来 vs 现在"。最后定在 −17.5% 那一档 |
| `favicon-proof.png` | 验证图（12-16）：透明底的 ICO / PNG 和自适应的 `favicon.svg` 在浅色、深色标签栏上的样子。SVG 那部分是浏览器在对应主题下实际渲染出来的 |
| `iswink-wordmark.svg` / `iswink-wordmark-ivory.svg` | 12-14 第一版的整词字标，留档 |
| `old-iswink-logo.svg` | 模板自带的旧标志，留档 |
| `tools/` | 12-14 到 12-16 出对比稿时用的脚本，留档。**现在改 logo、出成品都不在这里**（形状在 `components/BrandLogo/shape.mjs`，成品在 `scripts/build-brand-assets.mjs`）；这些脚本不能直接运行，要另外装 fontkit 和 sharp。其中的 `mark.mjs`、`stroke.mjs` 画的是手写的 w |
