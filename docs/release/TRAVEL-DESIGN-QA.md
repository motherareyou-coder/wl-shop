# wink 旅行页面还原验收

2026-12-26 在 wl-shop 的 develop 分支上用 `pnpm run dev` 启动，基线为 `f3cf898`。从 [review.html](../design/iswink/travel-demo/review.html) 打开评审稿，以其中的首页、旅行浏览、当地分享和咨询流程为准。保留正式页头、动态 Banner 和商城入口。订单与管理端的验收仍按[三端验收记录](WINK-ACCEPTANCE.md)单独进行。

## 首页实测截图

[桌面 1440](wink-qa/travel-design/home-1440.jpg) · [平板横向 1194](wink-qa/travel-design/home-1194.jpg) · [平板纵向 834](wink-qa/travel-design/home-834.jpg) · [手机 390](wink-qa/travel-design/home-390.jpg)

环境为 Chromium，访问 [本地英文首页](http://localhost:3000/en)。实际内容走开发环境接口。测试浏览器拦截了写入，包括浏览计数。需要登录或响应回执的检查使用浏览器内的临时响应，不会发送申请、咨询、评论或订单到服务器。

## 已验收

- [x] 首页依次显示三项保障、四张目的地卡、主推路线与三条小卡、当地分享、地陪、三步咨询、责任说明和 FAQ、浅色页脚。桌面 1440 × 900 时第一排图片起点约为 767 px。目的地加载底色为灰绿 `#dfe5e2`。
- [x] 点击 [目的地目录](wink-qa/travel-design/destinations-1440.jpg) 中的北京，进入[城市介绍](wink-qa/travel-design/city-1440.jpg)。确认目录 14 张图加载，城市详情显示 3 条线路、关联攻略和地陪入口。定制表单预填 Beijing。
- [x] [线路列表](wink-qa/travel-design/trips-1440.jpg) 实测 33 条。选择北京后为 3 条，再选 1 天和商务可看到无匹配提示。浏览器后退恢复 3 条，清空筛选恢复 33 条。进入[北京五日线路](wink-qa/travel-design/trip-1440.jpg)后可展开第 2 天，进入定制表单可读到线路名称和天数。
- [x] 攻略列表切换一级分类、回到全部、进入攻略正文。正文保留作者、阅读时间、关联线路和其他攻略。当地分享列表无数据时提供攻略入口。
- [x] [地陪列表](wink-qa/travel-design/hosts-1440.jpg) 的城市、语言、兴趣可筛选和清空。进入[地陪主页](wink-qa/travel-design/host-1440.jpg)后点击询问档期，[单独找地陪](wink-qa/travel-design/companion-390.jpg)保留首选人员。未登录申请地陪跳转到登录页，回跳参数为 `/en/staff/apply`。模拟登录查看[申请表](wink-qa/travel-design/apply-390.jpg)，可选择 14 个城市。
- [x] 从线路依次切换[私人定制](wink-qa/travel-design/custom-1440.jpg)、[行程与地陪](wink-qa/travel-design/full-1440.jpg)、单独找地陪，目的地随线路带入。定制支持展开预算和可选服务、切换简短咨询。验证日期、人数、出错后保留输入、重试、回执、重置和地陪申请登录回跳。
- [x] 首页咨询只有姓名和邮箱必填。验证空提交、邮箱格式、桌面切换手机保留输入、拦截第一次失败再成功、同一请求键重试、关闭对话框后重置。
- [x] 首页按后台顺序展示前 5 个常见问题，点击全部问题到[帮助中心](wink-qa/travel-design/help-390.jpg)，可展开第 8 条。页脚可进入[服务说明](wink-qa/travel-design/how-1440.jpg)，再进入定制。页头商城链接实测到达 `/en/product-list`。
- [x] 访客和本地模拟登录分别验证点击账户、移向地球、按 Esc 后收起并归还焦点，检查退出和手机菜单。对照[访客](wink-qa/travel-design/guest-1440-account.jpg)、[模拟会员](wink-qa/travel-design/member-1440-account.jpg)、[语言](wink-qa/travel-design/guest-1440-language.jpg)、[1024](wink-qa/travel-design/guest-1024.jpg) 和 [1025](wink-qa/travel-design/guest-1025-account.jpg)。
- [x] 用浏览器临时响应检查已授权案例入口、案例到关联地陪、动态列表到详情、已有评论展示、游客点赞到登录及回跳地址。临时内容没有进入项目页面或截图目录。
- [x] 在 320、390、720、721、768、1024、1025、1440 px 检查首页和主要公开页面的主标题、页面宽度及可见区域。首页、线路、地陪、攻略列表和三种咨询页另跑项目断点回归，含 834、1194、1441、1920、1921 px。手机触摸滑动可切换 Banner。改动的 38 个 Vue 和 TypeScript 文件通过 ESLint。

## 数据与未覆盖项

- 当前首页推荐接口没有返回已授权案例和地陪动态。主推位显示真实线路，当地分享区显示带作者的真实攻略。6 位地陪均未提供头像，使用后台常驻城市或关联线路的照片配姓名缩写。有头像时优先使用本人头像。
- [ ] 待后台提供已公开的动态、已授权案例及头像后，对真实内容复核。当前模拟结果只覆盖界面和跳转。
- [ ] 本轮未测生产 SSR、真机浏览器、真实写入、支付及履约。开发环境关闭 SSR。测试命令中的 `--client` 只用于此环境，省略该参数时保留服务端 HTML 检查。

## 重跑主要检查

在项目根目录运行 `pnpm run dev` 后，另开终端执行以下命令。日期、提交和登录检查使用脚本内的拦截响应。

```powershell
python -X utf8 scripts/check-iswink.py --url http://localhost:3000 --client --pages home list detail custom full companion staff profile articles
```
