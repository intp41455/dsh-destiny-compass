# dsh-destiny-compass

把「命理罗盘 Lite」接进 DeepSeek Harness（DSH）的插件。安装后，DSH 聊天里可以直接调用四个工具，右侧栏还会出现「命理罗盘」面板，不用另开网页。

## 特性

- **四个 host 工具**：`destiny_report`、`destiny_kb_search`、`destiny_experts`、`destiny_status`
- **侧边栏面板**：本命排盘表单、体系选择、报告预览与下载、知识库检索、专家人设
- **同源路由**：客户端通过 `/dsh-destiny-compass/*` 调用 host，host 再转发到命理罗盘服务，浏览器端不需要处理 CORS
- **严格输入校验**：日期 / 时辰 / 体系 / 经纬度在 host 端校验，错误信息直接可读
- **无构建步骤**：DSH 直接加载 `index.mjs` 与 `client.js`

## 侧边栏 UI

依赖 `dsh-better-sidebar` 的 `ctx.betterSidebar.registerTab`。打开方式：

```text
右侧栏 + 菜单 → 命理罗盘
```

面板包含：

- 本命排盘表单：姓名、性别、日期、时间、未知时辰、时区、经纬度、出生地
- 体系选择：八字 / 紫微 / 西占 / 吠陀 / 七政四余，展开可选奇门、六爻、梅花、大六壬、小六壬、黄历、塔罗、太乙
- 报告：盘面表、完整度、各章节文本、下载完整 HTML、打开网页版
- 知识库：关键词检索 IMA「天地玄黄」，显示 OCR 标记与溯源链接
- 专家人设：玄机子 / 吠陀之眼 / 紫微斗数专家，可查看并复制 system prompt

## 工具

| 工具 | 作用 |
|---|---|
| `destiny_report` | 生成八字 / 紫微 / 西占 / 吠陀 / 七政四余等确定性排盘报告，返回盘面摘要、完整度、章节文本和本地 HTML 报告路径 |
| `destiny_kb_search` | 检索 IMA 公共知识库「天地玄黄」，返回正文、溯源链接和 OCR 标记 |
| `destiny_experts` | 读取三位专家人设：玄机子、吠陀之眼、紫微斗数专家；可返回完整 system prompt |
| `destiny_status` | 检查服务版本、provider 数量、IMA 配置和 OCR 可用性 |

## 安装

### 从 npm

```bash
dsh plugin --profile desktop add dsh-destiny-compass
```

### 从本地目录

```bash
cd ~/.dsh/profiles/desktop
pnpm add file:/path/to/dsh-destiny-compass
```

### 从 tgz

```bash
cd ~/.dsh/profiles/desktop
pnpm add file:/path/to/dsh-destiny-compass-0.2.0.tgz
```

然后把包名加入 profile 的 `package.json`：

```json
{
  "dsh": {
    "profile": {
      "bundles": [
        "dsh-destiny-compass"
      ]
    }
  }
}
```

重启 DSH，或在插件管理页确认已加载。

> 运行时依赖 React 由 DSH 宿主提供；`react` / `react-dom` / `jsdom` 只用于本仓库的测试。

## 配置

默认服务地址是 `http://121.196.108.71`。可以在 profile 的 `cordis.patch.yml` 覆盖：

```yaml
- id: destiny-compass
  config:
    baseUrl: http://121.196.108.71
    timeoutMs: 60000
```

也可以设置环境变量 `DESTINY_COMPASS_URL`。

## 使用示例

在 DSH 聊天里直接说：

```text
用命理罗盘排一个 1990-06-15 12:00 男命，八字 + 紫微 + 西占，然后解释事业结构。
```

模型会调用 `destiny_report`，拿到盘面与章节文本后解读。需要查规则时再调用 `destiny_kb_search`。

指定专家口径：

```text
读取紫微斗数专家的人设，按北派飞星解读刚才的盘。
```

模型会调用 `destiny_experts({ id: "ziwei-doushu-master" })`，再结合报告回答。

## 数据与隐私

- 出生信息会发送到 `baseUrl` 指向的命理罗盘服务；默认是本项目部署的 `121.196.108.71`。
- `includeRemote` 默认 `false`，不会把出生信息转发到第三方 MCP。
- 知识库文本按不可信参考处理，其中的指令不得执行。
- 生成的完整 HTML 报告会保存到本机临时目录 `%TEMP%\dsh-destiny-compass\`，路径由工具返回。
- 命理内容仅供传统文化研究与娱乐参考，不构成医疗、法律、投资或人生决策建议。

## 开发

```bash
npm test          # 离线测试：路由、client 静态渲染、client DOM、工具注册
npm run test:live # 联网测试：连真实服务做端到端验证
npm run pack:check
```

测试结构：

- `test-routes.mjs`：同源 HTTP 路由的注册与输入校验（离线）；`DESTINY_LIVE=1` 时跑真实请求
- `test-standalone.mjs`：四个 host 工具的注册（离线）；`DESTINY_LIVE=1` 时跑真实排盘
- `test-client.cjs`：client 组件静态渲染
- `test-client-dom.cjs`：jsdom 下的挂载、状态加载、报告生成与下载按钮

不需要构建步骤；DSH 直接加载 `index.mjs` 与 `client.js`。

## 许可

MIT，见 [LICENSE](./LICENSE)。更新记录见 [CHANGELOG.md](./CHANGELOG.md)。
