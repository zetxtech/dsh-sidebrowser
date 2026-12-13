# DSH Sidebrowser

**在 DSH Desktop 侧边栏中，让 Agent 和你使用同一个网页。**

让 Agent 读取当前页面、操作控件、提取列表或表格，并在每一步之后检查页面变化。你可以继续使用原来的登录状态，不需要另开 Chrome、安装浏览器扩展或修改 DSH 安装包。

## 安装

```sh
dsh plugin --profile desktop add dsh-sidebrowser@0.4.6
```

安装后重启 DSH Desktop，并确认插件已启用。

## 开始使用

在当前对话打开右侧「浏览器」，登录目标网站，然后告诉 Agent 你想完成什么。例如：

```text
/dsh-sidebrowser 阅读当前页面，找到本周的待办事项，并先列出结果，不要修改页面内容。
```

Agent 会先查看页面，再执行需要的操作并检查结果。多个标签页时，说明要使用哪一个；需要打开新页面时，可以直接给出网址。

## 可以用它做什么

| 任务 | 能力 |
| --- | --- |
| 阅读网页 | 查看页面内容和控件，按区域读取，提取链接、标题、列表和表格 |
| 完成页面操作 | 点击、输入、选择、滚动、等待页面变化，并在操作后重新检查 |
| 查看页面状态 | 获取截图、调整页面视口、管理当前会话中的标签页 |
| 排查网页问题 | 查看页面错误和请求、检查元素样式、观察变化及可用的性能信息 |

页面诊断工具以 `browser_dev_*` 命名；常规浏览和页面操作使用 `browser_*` 工具。

### 浏览与操作

| 工具 | 用途 |
| --- | --- |
| `browser_tabs` | 查看当前会话中的网页标签及其加载状态 |
| `browser_snapshot` | 快速查看页面内容、标题、链接和可操作控件 |
| `browser_read` | 按区域读取页面文字或控件；读取原始 HTML 需单独开启权限 |
| `browser_act` | 点击、输入、按键、滚动、选择、等待或刷新页面 |
| `browser_extract` | 提取页面中的链接、标题、列表或表格 |
| `browser_navigate` | 打开网页，或导航到已有标签页 |
| `browser_screenshot` | 截取当前页面可见区域，查看布局和图表 |
| `browser_viewport` | 调整页面视口，用不同屏幕尺寸查看网页 |
| `browser_close` | 关闭当前会话中指定的网页标签 |
| `browser_eval` | 在网页中执行 JavaScript；默认关闭，需在插件配置中开启 |

### 页面诊断

| 工具 | 用途 |
| --- | --- |
| `browser_dev_debug` | 开始、查看、清空或停止页面诊断记录 |
| `browser_dev_console` | 查看网页控制台消息和页面错误 |
| `browser_dev_network` | 查看页面请求及其可读取的详情 |
| `browser_dev_inspect` | 检查元素、布局、样式和遮挡情况 |
| `browser_dev_styles` | 查看样式规则，并临时应用或恢复样式调整 |
| `browser_dev_performance` | 查看浏览器可提供的页面性能信息 |
| `browser_dev_storage` | 读取当前网站的本地存储、数据库和缓存；默认关闭 |
| `browser_dev_watch` | 观察指定元素的事件和页面变化 |
| `browser_dev_sources` | 查看页面引用的脚本、样式及可读取的源码 |

## 权限与隐私

普通页面阅读和操作可直接使用。以下能力默认关闭，可在 DSH 的插件配置中按需单独开启：

| 配置项 | 默认值 | 开启后允许 |
| --- | --- | --- |
| `enableEval` | `false` | 在网页中执行 JavaScript |
| `allowHtmlRead` | `false` | 读取网页原始 HTML |
| `allowStorageRead` | `false` | 读取当前网站的本地存储、数据库和缓存 |
| `allowNetworkBodyCapture` | `false` | 在页面诊断时选择采集网络正文预览 |

开启 `allowNetworkBodyCapture` 后，还需在开始诊断时选择 `captureBodies: true`。网页正文、源码、存储和日志可能包含网站业务数据；仅在需要时启用相关能力。页面 URL 中常见的凭据参数会在输出中遮蔽。

## 使用范围

- 插件连接 DSH Desktop 官方侧边栏中的网页；你和 Agent 看到并操作的是同一页面。
- 页面内容读取以当前已加载的主文档为准。跨域 iframe 可以显示和列出，但不能读取其页面内容。
- 分页、尚未加载的内容和虚拟列表需要继续在网页中加载后再读取。
- 页面加载或动作已派发不一定代表网站业务已完成；重要操作请查看页面反馈。你接手页面后，Agent 应重新查看当前状态再继续。
- 请停用其他注册同名 `browser_*` 工具的插件，避免工具冲突。

## 兼容性

适用于 DSH Desktop `0.2.x`，依赖 Cordis `~4.0.4` 或 `~4.1.0`。DSH Desktop `0.2.2-rc.3` 起支持新版插件入口，也兼容旧版入口。

## 许可

本项目采用 MIT License。第三方代码来源见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
