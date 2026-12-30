# 北京跨年行程路线图 · GitHub Pages

手机端访问地址：https://ClearF1007.github.io/beijing-trip-guide/

包含两个纯静态页面：
- `index.html`：行程路线图、每日景点路线（腾讯地图 GL JS）、iPhone 日历订阅入口
- `food.html`：每日美食方位图，覆盖 5 天早中晚与顺路加餐（26 个美食点位），与景点路线叠加

按相对路径提供 `beijing-reminders.ics` 日历提醒下载。

> 注意：腾讯地图 Key 同时写在 `index.html` 与 `food.html` 的 `TENCENT_MAP_KEY` 常量中；若更换 Key，需同步修改这两个文件。

## 部署方式

由 `.github/workflows/pages.yml` 自动部署：推送到 `main` 分支后，GitHub Actions 将仓库根目录内容发布为 GitHub Pages（Build and deployment → Source: GitHub Actions）。

页面和日历提醒包含原计划的出行日期、酒店、车次及行程时段。仓库设为公开后，任何人都可以查看这些信息。
