# 澜港日报 · 一座港城的三个小时

一道困难级 Visual Coding 网站开发题。虚构新闻门户在不同时间点还原可见稿件。打开一个本地文件即可体验，不需服务器、构建步骤、第三方库或网络。

**从这里开始**　先完整解压，保留子目录。在桌面 Chrome 中打开本目录的 [index.html](index.html)，启用 JavaScript。默认显示 12:00 的全部五篇报道。重置版面或刷新即可回到起点。实测环境和范围见 [验证记录](proof/checks.md)。

## 一分钟验读

1. 选择 09:00，头条是北灯塔首航。打开西栈桥客轮稿，只有第 1 版的 12 班。关闭后回到原处。
2. 点 10:00，头条变为 14 班，仍只计三稿。打开头条，展开更正对照，比较 16 班和 14 班。切换第 1 版看原文。点击返回版面或按 Esc 关闭。
3. 拖动时间条，或聚焦后用左右方向键逐分钟调整。10:30 首航稿回到头条。11:00 市集预告撤下，只剩两稿。此时点文化，应得到空频道提示。重置后从「港湾现场」点回 10:30 可再查原版面。
4. 点港区图放大核对地点。时间轴列全港事件，切换频道仅筛选稿件。时间轴会随截止时间回退，不显示将来的消息。所有时间均为同一天的模拟本地时间。

## 四项材料

| 内容 | 文件和用法 |
| --- | --- |
| 原始需求与追加约束 | [brief.md](brief.md) |
| 输入与设计 | [两档版面设计](inputs/layout.svg)、[港区图](inputs/map.svg)、[首航](inputs/harbor.svg)、[渡轮](inputs/ferry.svg)、[市集](inputs/market.svg)、[稿库](inputs/newsroom.js)、[编辑操作表](inputs/edits.csv)、[人工预期](inputs/expected.csv)、[乱序样本](inputs/shuffled.json) |
| 完整参考成品 | [入口](index.html) 加上 app 目录的 [版面算法](app/edition.js)、[阅读交互](app/main.js) 和 [样式](app/style.css)。输入脚本和插画也随包提供。 |
| 验收 | [是非表](rubric.csv)、[观察记录与四张实拍](proof/checks.md)、[来源及选题对照](sources.md) |

## 数据与复核方法

原始数据在 inputs/newsroom.js，前缀 `window.NEWS =` 后是 JSON 对象。直接使用本地脚本可避免 file 协议下跨文件读取受限。stories 以编号 id、分钟 time、版次 v 标识事件，withdrawn 表示撤稿。pins 的 seq 是指令顺序。先取得时点内各稿终态，再去掉撤稿，按频道筛选，置顶优先，余下按时间倒序、编号升序。历史索引由同一截止时刻生成，时间轴合并同一分钟的同稿更新。无账户、缓存、追踪或对外请求。

要手工复验乱序，复制整个题目目录，保留 newsroom.js 的赋值前缀，用 shuffled.json 全文替换等号后的对象。重新打开副本，对照 expected.csv。A1 表示 A 稿第 1 版，空单元格表示无稿，count 是全版篇数。09:00 前的行用于检验版面算法初始状态；滑条开放 09:00 至 12:00。CSV 使用 UTF-8 编码。

键盘可用 Tab 依次选择频道、时间、稿件及专题按钮。详情使用浏览器原生对话框。模态焦点与回流核查参考 [W3C 对话框模式](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) 和 [W3C 回流说明](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)，链接只供查阅，离线运行不加载外部文档。
