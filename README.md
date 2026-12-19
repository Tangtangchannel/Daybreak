# Daybreak

每天在聊天窗口读几条重要变化，想弄清来龙去脉时，点一条链接查看时间线、来源和分析。

**当前版本为中文交互原型。** 2026 年 12 月 18、19 日两期简报、机构消息、证据和日程均为模拟数据。没有后台采集、实际核验或自动投递服务。

[下载离线原型](https://github.com/Tangtangchannel/Daybreak/releases/latest/download/Daybreak.html) · [阅读一份详情](briefs/2026-12-19.md) · [开发规范](CONTRIBUTING.md) · [白皮书原文](docs/whitepaper-v1.md)

## 体验一次分享

1. 下载并用浏览器打开 Daybreak.html。点「分享速览」查看最多三条变化和一个链接。
2. 点「系统分享」选择设备上的应用与收件人。浏览器未提供系统分享时，点「复制速览」后粘贴。剪贴板不可用时可手动复制。
3. 单独打开事件，点「分享」即可获得该事件的详情链接。待核实事件只在详情中标注展示。
4. 打开链接需要网络、GitHub 登录及本仓库读取权限。消息文字本身对收件人可见。请勿为了让人看单条消息而授予整个代码库的访问权限。

> Daybreak · 2026-12-19（演示）<br>
> • OpenAI 多模态 API 开放，首批仅限已验证团队。<br>
> • NASA 探月飞船进入预定轨道，下一步测试深空通信。<br>
> • Linux 长期支持版修复网络及文件系统问题，部分发行版已推送。<br>
> [详情（需仓库权限）](briefs/2026-12-19.md)

分享只包含已编写的短句。**私人导出**的 Markdown / JSON 还会包含待办，请先检查内容。收藏、称呼和待办由当前浏览器在本地保存，换文件或设备可能无法沿用。

## 本地开发

使用 Node.js 20+、npm 和 Google Chrome。在仓库根目录执行以下命令。

```sh
npm ci
npm run build
npm test
```

用浏览器打开 `dist/Daybreak.html`。如 Chrome 不在默认位置，设置 `CHROME_PATH` 为浏览器可执行文件路径。测试中的社交分享和剪贴板使用替身，不会联系真实用户。

| 位置 | 作用 |
| --- | --- |
| src/app.html、app.js、style.css | 页面模板、状态和交互 |
| src/events.js | 两期演示事件及证据 |
| src/digest.js、share.js | 速览选择、链接生成与系统分享 |
| scripts/build.cjs、reports.cjs | 构建离线文件与只读详情 |
| briefs/ | 提交到 Git 的模拟详情页，供消息链接访问 |
| assets/ | 插画、缩略图和中文合成语音 |
| tests/ | 数据边界及浏览器回归测试 |

图标来自 Lucide，许可随构建文件内嵌。[插画与演示配图生成记录](docs/artwork.md)。详见[消息投递设计](docs/delivery.md)。
