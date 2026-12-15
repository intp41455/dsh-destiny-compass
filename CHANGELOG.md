# Changelog

本项目所有值得记录的变更都写在这里。
格式参考 [Keep a Changelog](https://keepachangelog.com/)；版本号遵循 SemVer。

## [0.2.0] - 2026-12-15

### Fixed
- 经度 / 纬度传 0 时被当成缺省值覆盖成北京坐标；现在 0 是合法值。
- 请求体过大时路由不返回任何响应、请求挂起；现在返回 413 并继续读完请求流。
- 非法 JSON 请求体现在返回 400（原来一律报成 502）。
- 非 JSON Content-Type 现在返回 415。
- 上游返回 2xx 但内容不是 JSON 时不再静默返回 null，改为明确报错。
- 请求超时现在给出「请求超时（N ms）」提示。
- 侧栏里上游返回的链接先经过 http/https 白名单，防止 javascript: 等注入。

### Added
- 侧栏错误边界：面板崩溃时显示错误与「重试」，不再整块白屏。
- 侧栏状态卡增加「刷新」按钮。
- date / time / systems / 经纬度在 host 端严格校验，未知体系会列出可选值。
- 测试改为带断言的自动化测试：离线部分不依赖外网，联网部分由 `DESTINY_LIVE=1` 开启。
- LICENSE、CHANGELOG、.gitignore，以及 package.json 的 scripts / engines / devDependencies。

## [0.1.0] - 2026-12-01

### Added
- 初次发布：destiny_report / destiny_kb_search / destiny_experts / destiny_status 四个工具，命理罗盘侧边栏面板与 /dsh-destiny-compass/* 同源路由。
