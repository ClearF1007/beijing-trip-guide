# 北京跨年行程路线图 · GitHub Pages

手机端访问地址：https://ClearF1007.github.io/beijing-trip-guide/

包含五个纯静态页面（移动端 App 化布局：底部 Tab 切换、页内独立滚动、地图可页内全屏）：
- `index.html`：行程路线图、每日景点路线（腾讯地图 GL JS）、iPhone 日历订阅入口
- `guide.html`：景点智能讲解地图，16 个景点 + 79 个内部子点位（宫殿/殿宇等）的专业图文与中文语音讲解；浏览器定位自动识别附近景点与子点位，支持手动选择、模拟到达、逐句高亮朗读与已听标记
- `photo.html`：景点拍照机位地图，16 个景点 + 70 个机位 + 91 张实景样图 + 210 条姿势样本（每机位 3 条），含站位、光线时段、镜头构图、避坑提示；支持定位自动识别、手动选择、模拟到达、语音朗读与已拍标记。每个机位上方为实拍样图（可左右滑动、点图看大图/切换），图片存放在 `img/spots/`（整理自公开攻略与社交平台，仅作机位参考，版权归原作者）
- `food.html`：每日美食方位图，覆盖 5 天早中晚与顺路加餐（26 个美食点位），与景点路线叠加
- `memo.html`：临时备忘（景点备忘 / 美食备忘两类），支持浏览器语音输入转文字、勾选已办、修改删除、复制备份与清空；数据只存本机 localStorage（key `bj-memo-v1`），不上传服务器

共用资源：`app.css`（移动端 App 式布局与全屏地图样式）、`app.js`（底部 5 个 Tab 的导航栏、地图全屏按钮、整页缩放拦截、移动端重排与自动滚动）。
按相对路径提供 `beijing-reminders.ics` 日历提醒下载。

> 注意：腾讯地图 Key 同时写在 `index.html`、`food.html`、`guide.html` 与 `photo.html` 的 `TENCENT_MAP_KEY` 常量中；若更换 Key，需同步修改这四个文件。定位数据仅在本机浏览器计算，不上传服务器。

## 部署方式

由 `.github/workflows/pages.yml` 自动部署：推送到 `main` 分支后，GitHub Actions 将仓库根目录内容发布为 GitHub Pages（Build and deployment → Source: GitHub Actions）。

页面和日历提醒包含原计划的出行日期、酒店、车次及行程时段。仓库设为公开后，任何人都可以查看这些信息。
