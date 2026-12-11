# System Monitor / SSH Monitor 上游更新与个人定制差异审计

- 审计日期：2026-12-11
- 本地项目：`D:\Project\ssh-monitor`
- 官方仓库：<https://github.com/lcx-0504/sysmonitor>
- 个人 fork：<https://github.com/ryjs140/ssh-monitor>
- 审计方式：只读核查 Git 历史、工作区差异、源码调用链、官方 Issue/PR；未修改源码、未合并、未构建、未推送

## 一、结论摘要

1. **GitHub 上的 fork 是纯上游 v1.2.0，没有任何个人提交。** fork 的 `main` 与上游发布提交 `cfb599b` 是同一个 SHA；全部定制都存在于本地未提交的工作区改动中。
2. **官方不是“更新了两次”。** 从 v1.2.0 到现在共有 **49 个提交、8 个已发布版本号**（1.4.0、1.4.1、1.4.2、1.5.0、1.5.1、1.5.2、1.6.0、1.6.1）。其中 1.3.0、1.5.3 只出现在 CHANGELOG 或内部开发中，没有独立的 manifest 版本提交。
3. **官方“最新稳定版”是 1.6.1，不是 GitHub 主分支。** GitHub `main` 停在 v1.6.0（`7655643`，2026-11-16）；Marketplace 已发布 1.6.1（2026-11-28），本机 VS Code 安装的就是 `lichenxi.sysmonitor-1.6.1`。1.6.1 相对 1.6.0 改了 20 个文件、+191/−53 行，但这些改动没有进入 GitHub 仓库。
4. **个人定制共 16 项。** 按 A–F 分类：A（官方已完全解决）4 项，B（部分解决）2 项，C（官方尚未解决）2 项，E（独立定制）6 项，F（应废弃）2 项；没有纯 D 项，但 CPU 温度在官方多服务器架构下必须按 D 类方式重写。
5. **没有任何一个个人 hunk 可以直接 cherry-pick 到 1.6.1。** 本地 `extension.js` 的 1,992 行中，个人改动 387 行；官方把该文件拆成 61 字节入口加 `src/` 约 10,463 行模块，原有 provider、Webview HTML、activate 流程全部重写。
6. **推荐方案：以 1.6.1 为基线重做最小 fork（方案 B）**，只保留品牌、CPU 温度、三项 UI 偏好和 VSIX 引导；放弃采样生命周期、extensionKind、状态栏显隐等已被官方完整解决的补丁。预计 **3–4.5 人日**。如果 CPU 温度不是刚需，直接转官方 1.6.1（方案 A）只需约 0.5 人日，长期维护成本最低。

## 二、项目与版本基线

### 2.1 本地仓库状态

| 项目 | 值 | 说明 |
|---|---|---|
| 分支 | `main` | 跟踪 `origin/main` |
| HEAD | `cfb599b` | 与上游 v1.2.0 发布提交同一 SHA |
| 远程 | `https://github.com/ryjs140/ssh-monitor.git` | 只有 fork，没有 `upstream` remote |
| 与官方关系 | 落后 49 个提交，领先 0 个 | `cfb599b` 是官方 `main` 的祖先 |
| 工作区 | 7 个文件已修改，1 个文件未跟踪 | 全部个人定制都在这里，未提交 |
| 版本号 | `1.2.1` | 只存在于工作区 `package.json`，Git 中没有对应提交或标签 |
| 构建产物 | `release/ssh-monitor-1.2.0.vsix`、`1.2.1.vsix` | 两个包都包含个人定制；1.2.0 包的 manifest 版本仍是 1.2.0 |

工作区差异规模：

| 文件 | 新增 | 删除 |
|---|---:|---:|
| `extension.js` | 208 | 179 |
| `package.json` | 14 | 11 |
| `package.nls.json` | 6 | 6 |
| `package.nls.zh-cn.json` | 6 | 6 |
| `README.md` | 14 | 22 |
| `README.zh-CN.md` | 14 | 25 |
| `CHANGELOG.md` | 5 | 0 |
| 合计 | **267** | **249** |

另有未跟踪文件 `test/test-cpu-temperature.js`（39 行）。

### 2.2 官方仓库与发布状态

| 项目 | 值 |
|---|---|
| GitHub 主分支 | `7655643`，`Release 1.6.0`，2026-11-16 |
| Marketplace 稳定版 | `1.6.1`，2026-11-28 |
| 本机已安装 | `C:\Users\GFY\.vscode\extensions\lichenxi.sysmonitor-1.6.1`，来源 `gallery`，安装时间 2026-11-29 |
| 仓库标签/Release | 无 tag、无 GitHub Release；版本只记录在 `package.json` 和 `CHANGELOG.md` |
| 仓库规模 | 81 个提交；`src/` 约 10,463 行；31 个测试文件、444 个 `test()` |
| Issue/PR | PR #1 已合并；PR #2 关闭（GitHub 未记录 merge commit，功能在 1.6.0 实现）；PR #5 关闭未合并；Issue #4、#6 已关闭 |

### 2.3 版本时间线（以 package.json 版本为准）

| 版本 | 日期 | 提交 | 相对上一阶段的提交数 | 差异规模 | 备注 |
|---|---|---|---|---:|---|
| 1.2.0 | 2026-04-16 | `cfb599b` | — | — | 本地定制基线 |
| 1.4.0 | 2026-09-24 | `24c11e1` | 1 | 48 文件，+3,743/−2,074 | 单个大提交（1.3/1.4 历史被压缩）；CHANGELOG 同时补写 1.3.0，但 manifest 从未出现 1.3.0 |
| 1.4.1 / 1.4.2 | 2026-09-24 | `a58d913` / `c63c6c7` | 含在下一段 | — | 同日三个补丁版本 |
| 1.5.0 | 2026-09-25 | `28fdda1` | 6（1.4.0→1.5.0） | 48 文件，+5,933/−1,117 | 多服务器监控 |
| 1.5.1 / 1.5.2 | 2026-09-27 / 09-29 | `7c81d7a` / `7140ed4` | 5（1.5.0→1.5.2） | 64 文件，+4,560/−2,228 | workspace 扩展主机、SSH 采样稳定 |
| 1.6.0 | 2026-11-16 | `7655643` | 37 | 138 文件，+16,803/−6,332 | 含未单独发布的 1.5.3 开发内容 |
| 1.6.1 | 2026-11-28 | 不在 GitHub | — | 20 文件，+191/−53（对 1.6.0） | 仅 Marketplace/VSIX；修复 1.6.0 磁盘回归与 GPU 卡死 |

### 2.4 共同祖先与定制基线

- 共同祖先：`cfb599bd7c0d116a89dda752961299a4f3ece7f4`（v1.2.0）。
- 个人定制基线：v1.2.0 的 `extension.js` 单文件架构 + v1.2.0 的 manifest/i18n/README。
- 个人版本没有独立提交，因此“1.2.1”只是工作区版本号，不是可复现的 Git 版本。

## 三、历史个人改动完整清单

以下内容不是根据提交说明整理（仓库中没有个人提交），而是逐段核对工作区 diff、源码调用链和构建产物后还原。UI 类改动的“原始问题”没有 commit message 可查，属于从代码结构推断，已在表中注明。

### 3.1 总览

| 编号 | 改动 | 类型 | 影响面 |
|---|---|---|---|
| P01 | CPU 温度采集与展示 | 功能新增 | `extension.js` 采集、payload、HTML、渲染、i18n |
| P02 | 采样循环与 Webview 解耦 | 生命周期重构 | provider、activate、deactivate、状态栏 |
| P03 | 扩展身份改名 | 品牌 | manifest、NLS、输出通道、状态栏、README、VSIX |
| P04 | 命令/视图/容器 ID 改名 | 标识 | manifest、命令注册、状态栏命令、workbench 视图 |
| P05 | GPU 温度/功耗改为两行右对齐 | UI 偏好 | CSS、GPU 卡片 DOM |
| P06 | 顶栏改为两列 grid | UI 布局 | CSS、顶栏 HTML |
| P07 | 移除“更新于”时间戳 | UI 偏好 | HTML、渲染逻辑、i18n |
| P08 | 版权区简化 | 品牌 | HTML、CSS |
| P09 | 启动引导改为 VSIX 提示 | 安装流程 | activate、globalState、命令 |
| P10 | `extensionKind: workspace` | 运行位置 | manifest |
| P11 | 状态栏按配置显隐 | 缺陷修复 | activate、`updateBar` |
| P12 | `deactivate` 清理 provider/bar | 资源清理 | activate、deactivate |
| P13 | README/CHANGELOG/截图更新 | 文档 | 中英文 README、CHANGELOG、本地截图路径 |
| P14 | CPU 温度测试脚本 | 测试 | `test/test-cpu-temperature.js` |
| P15 | 两个本地 VSIX | 构建产物 | `release/` |
| P16 | 保留 `retainContextWhenHidden` | 未改动的旧行为 | Webview 注册 |

### 3.2 P01 CPU 温度

**原始问题**：CPU 卡片只显示利用率、负载和核心数，没有温度。GPU 卡片已有温度，但 Linux 的 `hwmon`/`thermal_zone` 数据完全没有被读取。

**个人实现**（`extension.js:53-83`）：

- 扫描 `/sys/class/hwmon/hwmon*/name`，接受 `coretemp`、`k10temp`、`zenpower`、`cpu_thermal`、`cpu-thermal` 驱动；
- 对其他驱动，只接受标签匹配 `CPU`、`Package id N`、`Tdie`、`Tctl`、`TccdN` 的传感器；
- 找不到时回退到 `/sys/class/thermal/thermal_zone*`，只接受 `x86_pkg_temp`、`cpu-thermal`、`cpu_temp`、`cpu` 类型；
- 过滤 0–150 °C 之外的值，多个传感器取**最大值**；
- payload 增加 `cpuTemp`（`extension.js:1722`），CPU 详情区增加“温度”行（`extension.js:589`），渲染为 `62.3 °C` 或“不可用/N/A”，并带解释性 tooltip（`extension.js:790-796`）。

**行为变化**：CPU 卡多一行温度；没有可读传感器时明确显示不可用，不再静默缺失。

**副作用/技术债**：

- 每个采样周期同步读取十几个到几十个 sysfs 文件，没有缓存传感器列表；
- 白名单之外的驱动（部分主板 `nct6775` 之外的芯片、ARM 平台）可能读不到；
- 取“最热核心”而不是封装温度，多 die CPU 上读数偏高；
- 该实现直接读**扩展主机本地**的 `/sys`。在 Remote-SSH 中扩展主机在服务器上，结果正确；一旦迁到官方 1.6.x 的“本地窗口监控多台服务器”模式，扩展主机在 Windows，会读到本机而不是被监控服务器，必须重写为远程 collector。

### 3.3 P02 采样循环与 Webview 解耦

**原始问题**（v1.2.0 代码）：

- `tick` 只在 `resolveWebviewView()` 内创建；函数开头是 `if (!this._view || this._paused) return;`。侧栏面板从未打开时，状态栏永远停在占位文本，不显示真实数据。
- `_onGpuReady`、`_onChainDone` 也只在面板打开时注册，GPU 异步链在面板打开前完成时，第一次刷新会丢失。
- 修改 `sysmonitor.refreshInterval` 会走 `onDidChangeConfiguration → provider._resetTimer()`；如果面板还没打开，`this._tick` 尚未赋值，`setInterval(undefined, ms)` 会抛 `ERR_INVALID_ARG_TYPE`。
- 没有 provider 级 `dispose()`，`deactivate()` 为空。

**个人实现**（`extension.js:1618-1770`、`1925-1930`、`1983`）：

- 构造函数绑定 `_tick`，增加 `_timer`、`_diskTimer`、`_started`、`_disposed`；
- 新增 `start()`：立即采样一次、异步预热磁盘缓存、注册 GPU 回调、启动采样定时器和 10 秒磁盘定时器；
- 把原 `tick` 提取为 `_tick()`，只有 `this._view` 存在时才 `postMessage` 和 `_pushProcs`，但状态栏更新始终执行；
- `view.onDidDispose` 只清空 `_view`，不再清定时器；
- `_setSamplerTimer()` 统一重建定时器；`_resetTimer()` 在未启动或已销毁时直接返回；
- `dispose()` 清理定时器、回调和引用；`activate()` 中把 provider 注册为 `Disposable` 并调用 `start()`；`deactivate()` 销毁 provider 和状态栏项。

**行为变化**：扩展在 `onStartupFinished` 激活后就开始采样，面板未打开时状态栏也有数据；打开面板只触发一次立即刷新，不会新建第二套定时器。

**副作用/技术债**：

- 采样从“面板打开才跑”变成“始终跑”。v1.2.0 的 `_tick` 里有 `execSync('ss ...')`（最长 1 秒超时）、`getDiskInfo()`、`getAllGpus()` 等同步工作，即使面板关闭也每 2 秒执行一次，会持续占用扩展主机 CPU；这正是官方 1.3 起改用异步 collector 的原因之一。
- 仍保留 `retainContextWhenHidden: true`（`extension.js:1978-1981`）。官方 Issue #4 已证明该选项在长时间隐藏后会导致侧栏黑屏，1.6.0 已移除并改为可见性重建；个人补丁没有解决这一点。
- `start()` 中先 `_tick()` 再设置定时器，首次 tick 较重时会推迟定时器建立；不影响正确性，但会拉长首帧。

### 3.4 P03/P04 品牌与标识

**原始问题**：上游身份是 `LiChenxi.sysmonitor`，直接使用会与官方扩展混淆；Marketplace/Open VSX/GitHub 链接都指向上游，个人构建点进去会安装错版本。

**个人实现**：

- `package.json`：`name` 改为 `ssh-monitor`，`publisher` 改为 `ryjs140`，`version` 1.2.1，`homepage`/`bugs`/`repository` 改为个人 fork；
- 命令 `sysmonitor.openPanel` → `ssh-monitor.openPanel`；视图容器 `sysmonitor-container` → `ssh-monitor-container`；面板 `sysmonitor.panel` → `ssh-monitor.panel`（`package.json:43`、`51`、`54`、`62`）；
- 输出通道、状态栏 tooltip、状态栏兜底文本改为 `SSH Monitor`（`extension.js:1872`、`1960`、`1860`）；
- `package.nls.json` / `package.nls.zh-cn.json` 的 `displayName`、`description`、`viewTitle`、`viewName`、`cmdOpen` 全部改名；
- 配置命名空间**故意保留** `sysmonitor.*`，只把 `configuration.title` 改为 `SSH Monitor`，README 也注明这是为了兼容旧设置。

**行为变化**：扩展 ID 变为 `ryjs140.ssh-monitor`，可与官方扩展并存；设置项仍与官方共用同一命名空间。

**副作用/技术债**：

- 官方 1.6.1 中 `sysmonitor` 出现 **148 次、分布在 16 个文件**：`package.json` 65 次、`src/extension.js` 60 次、`action-visibility.js` 7 次，其余在 editor panel、multi-monitor、status bar、webview 等。个人只改了 3 个 ID，升级到 1.6.1 后若要保持隔离，需要改 11 个命令、`sysmonitor.editor` 面板 ID、约 29 处 context key，约 90 处替换。
- 配置命名空间共用意味着双装时两套扩展读写同一份 `sysmonitor.*` 设置；如果两个版本对同一键的解释不同，会出现“改一个影响另一个”的隐性耦合。
- 个人版本没有提交，品牌改动无法追溯，也无法从 Git 重建 VSIX。

### 3.5 P05 GPU 两行布局

**原始问题**：`.gpu-stats` 是单行 flex，温度与功耗两个 `span` 并排，每个都 `nowrap + ellipsis`；窄卡片上功耗容易被截断，标签和值也不对齐。

**个人实现**（`extension.js:467-468`）：`.gpu-stats` 改为 `flex-direction: column`，每个 `span` 用 `justify-content: space-between`，标签在左、粗体值在右；GPU 卡片高度增加约一行。

**行为变化**：温度、功耗各占一行，右侧对齐；窄宽度下不再截断功耗。

**副作用**：每张 GPU 卡多约 14px 高度，多卡机器上卡片明显变高；官方 1.4.1 已用 compact 模式（隐藏标签）加 ⓘ 弹层解决同一可读性问题。

### 3.6 P06 顶栏两列 grid

**原始问题**：v1.2.0 顶栏是 `flex + flex-wrap`，子元素依次是“性能/进程按钮、`.spacer`、`#updated` 时间戳、右侧按钮组”。侧栏变窄时右侧按钮组会被挤到第二行，时间戳也占用横向空间。

**个人实现**（`extension.js:383-390`、`543-550`）：

- `.topbar` 改为 `display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr)`；
- 左右按钮分别包进 `.topbar-left` / `.topbar-right`，各自 `justify-self: start/end`，`min-width: max-content`；
- 增加 `@media (max-width: 312px)` 覆盖为 `1fr auto`；
- 删除 `.spacer`、`.topbar-info` 及对应 HTML。

**行为变化**：顶栏固定两列，左右分组不会互相挤压；时间戳不再显示（P07）。

**副作用**：`min-width: max-content` 在极窄宽度下仍可能让 grid 溢出；官方 1.6.1 用 `space-between + flex-wrap + .wrap-groups` 加 JS 宽度测量处理同一问题，更稳。

### 3.7 P07 移除“更新于”时间戳

**原始问题/偏好**：`#updated` 显示 `更新于 HH:MM:SS`，在窄侧栏占用宽度；个人不需要该信息。

**个人实现**：删除 HTML 中的 `#updated`、`renderPerformance` 中的赋值、`updAt` 翻译键（`extension.js:976` 附近删除；i18n 对象中移除 `updAt`）。

**行为变化**：顶栏不再显示最后更新时间；不影响数据刷新。

**副作用**：失去“数据是否还在更新”的快速视觉反馈；官方 1.6.1 仍保留该字段，并在三语 i18n 中使用 `updatedAt`。

### 3.8 P08 版权区

**原始问题**：侧栏底部版权区链接到上游 Marketplace、Open VSX、GitHub，并署名 Li Chenxi；对个人 fork 来说，点击会引导安装官方版本，署名也不代表个人构建。

**个人实现**（`extension.js:574`）：改为单行 `SSH Monitor · v${pkg.version} · ${pkg.license}`，删除 `.copyright a` 样式。

**行为变化**：版权区无外链、无作者名；`LICENSE` 文件仍保留 MIT 文本和原版权声明，满足许可要求。

**副作用**：失去上游归属链接；如果后续要公开发布，建议保留一行“Based on System Monitor by Li Chenxi”以满足礼貌和溯源，而不是完全删除。

### 3.9 P09 启动引导

**原始问题**：v1.2.0 在非 Linux 本地窗口会提示把 `LiChenxi.sysmonitor` 写入 `remote.SSH.defaultExtensions`，以便远程自动安装。个人 fork 的 ID 是 `ryjs140.ssh-monitor`，且只通过 VSIX 分发；写上游 ID 会装错扩展，写个人 ID 又无法从 Marketplace 安装。

**个人实现**（`extension.js:1878-1898`）：

- 非远程且非 Linux 时，显示一次性信息：“SSH Monitor 需要安装在 Remote SSH 的 Linux 扩展主机中，请在该窗口运行‘从 VSIX 安装…’”；
- 用 `sshMonitor.remoteInstallHintDismissed` 记录“不再提醒”；
- `ssh-monitor.openPanel` 在该场景只提示需要在远程 Linux 扩展主机运行；
- 删除了原有的自动写入 `remote.SSH.defaultExtensions` 逻辑和本地 Linux 分支的重复提示。

**行为变化**：不再修改用户设置，也不再尝试自动安装；用户需要手动在远程窗口安装 VSIX。

**副作用**：安装步骤变多；如果以后发布到 Marketplace，这段提示需要改回“安装扩展”而不是“安装 VSIX”。官方 1.6.1 把类似动作放进设置页（`ssh-default-extensions.js`），fork 若沿用会写入 `ryjs140.ssh-monitor`，同样无法从 Marketplace 解析，需要改写或隐藏。

### 3.10 P10–P12 运行位置、状态栏与清理

**P10 `extensionKind: workspace`**（`package.json:20-22`）：v1.2.0 没有该字段，Remote-SSH 下扩展可能在本地 UI 扩展主机激活，读到 Windows 的 `/sys`（不存在）或错误平台。个人加上后强制在 workspace 扩展主机运行。官方 1.5.1 做了同样的事，并额外用 `context.extension.extensionKind !== Workspace` 识别“扩展被装在本地但窗口是远程”的场景，给出安装指引（`src/extension.js:244-249`）。

**P11 状态栏显隐**（`extension.js:1863-1869`、`1932-1946`）：v1.2.0 在 `activate()` 里无条件 `bar.show()`，即使 `statusBar.barEnabled=false` 也会留下一个空/占位状态栏项；个人删除该调用，改由 `updateBar()` 根据 `formatBarText()` 是否为空来 `show/hide`。官方 `StatusBarController.update()`（`src/view/status-bar-controller.js:119-127`）逻辑相同。

**P12 `deactivate` 清理**（`extension.js:1986-1992`）：个人新增 `_activeProvider` 全局引用，在 `deactivate()` 中 `dispose()` provider 和状态栏项。官方通过 `context.subscriptions` 统一 dispose session/provider/config store，并在 `deactivate()` flush 配置（`src/extension.js:204-209`、`253-256`）。

### 3.11 P13–P16 文档、测试与产物

**P13 文档**：README 中英文改为个人 fork 说明、VSIX 安装步骤、`ryjs140.ssh-monitor` 身份、`sysmonitor.*` 命名空间说明；删除 Marketplace 徽章和贡献者名单；截图改成本地 `./screenshots/*.png`；CHANGELOG 增加 1.2.1 两条（CPU 温度、GPU 布局）。

**P14 测试**：`test/test-cpu-temperature.js` 用字符串截取 `getCpuTemperature()` 源码，在 `vm` 中注入 fake `fs`，覆盖无传感器、双 socket 取最大、`k10temp` 毫度换算、NVMe 排除后回退 thermal、`nct6775` 的 `CPU` 标签、非法值、`acpitz` 排除等 11 个断言。测试本身有效，但依赖函数名和源码位置，重构后容易失效。

**P15 VSIX**：`release/ssh-monitor-1.2.0.vsix` 和 `1.2.1.vsix` 都包含 `getCpuTemperature()` 和 `ssh-monitor.*` 标识；1.2.0 包的 manifest 版本仍是 1.2.0，无法从版本号判断它已含定制。

**P16 `retainContextWhenHidden`**：个人没有改这一行，仍以 `{ webviewOptions: { retainContextWhenHidden: true } }` 注册侧栏（`extension.js:1978-1981`）。官方 Issue #4 的复现和 1.6.0 的修复都表明该选项是长隐藏黑屏的直接条件；升级时必须删除。

## 四、官方新增改动完整清单

### 4.1 1.3.0 / 1.4.x：单文件拆模块与性能面板扩展

> 说明：1.3.0 只存在于 CHANGELOG，manifest 从未发布 1.3.0；相关代码全部包含在 1.4.0 的单个大提交 `24c11e1` 中（1.3/1.4 的提交历史被压缩）。因此无法按 1.3 的提交粒度逐条核对，只能按代码和 CHANGELOG 交叉验证。

**架构与采集**

- `extension.js` 拆为 `src/`：`collectors/`（CPU、内存、网络、磁盘 I/O、磁盘拓扑、进程、SSH 流量、加速器）、`core/`（collector runner、command runner、scheduler、snapshot store、metric history、frame clock）、`config/`、`services/`、`ssh/`、`view/`、`i18n/`。
- 采集改为异步 + 单刷新调度器 + 快照存储；GPU 通过 provider 抽象，设备身份稳定化（`src/accelerators/nvidia-provider.js`、`src/core/monitor-scheduler.js`）。
- 配置改为声明式 schema + 深默认值 + 校验，刷新间隔 1–30 秒（1.6 扩展到 1–60）。
- 修复：内核线程名含 `/`、进程排序只对前 100 个排序、进程表右键菜单打开时刷新丢失、默认路由网络双计、SSH 流量方向、GPU 数量变化、GPU 标签透明度、GPU 进程身份匹配、前端 helper 覆盖 `window.postMessage` 导致刷新丢失。
- 新增自动化检查：语法、配置、collector、scheduler、accelerator、status bar、Webview、i18n、打包；当前仓库 31 个测试文件、444 个 `test()`。

**性能面板与交互（1.4.0–1.4.2）**

- 五个独立可见性组：CPU/内存、磁盘、网络/SSH、GPU 总览、GPU 卡片（`config-schema.js:70-77` 的 `hiddenGroups`）。
- SSH TCP RTT 延迟，和网络/SSH 卡片一起显示（`webview-html.js:134`、`monitor-view-model.js:198`）。
- GPU 型号去掉 NVIDIA/GeForce/Tesla 前缀；每卡按用户汇总 VRAM；当前用户占用的 GPU 支持主题色边框；空闲 GPU 选择器可关。
- 编辑器面板：原生标题栏按钮可开多个 Monitor Editor，侧栏和 Editor 共享快照与进程显示偏好。
- 进程表：名称/命令横向展开、单核/整机/两者 CPU 模式、已用/百分比/两者内存模式、PID 左对齐外的列一致、组合单元格复制完整文本。
- 图表：背景图表连续滚动；容量/速率/时长格式统一；GPU 用户颜色与进程标签阈值一致。
- 磁盘容量重做：reserved/used/available 分段条、占用/总量与百分比、四行明细；窄布局信息图标移到挂载路径旁。
- 设置面板：动画开关、分段对齐控件、稳定下拉菜单、条件 GPU 选项、可拖动覆盖滚动条。

### 4.2 1.5.0–1.5.2：本地多服务器与 SSH 连接池

- **本地窗口监控多台 Linux 服务器**：读取 SSH config alias，支持 `Include`；本地 Linux 额外保留本机设备页（`src/view/server-directory.js`、`src/services/device-monitor-manager.js`）。
- **Servers 页**：设备实时 CPU/内存/GPU 摘要；设备标签可拖动排序、中键关闭；同一机器的多个视图共享采集快照和图表历史。
- **多种视图**：侧栏、独立单设备 Editor、浮动窗口、SSH 终端、远程窗口；侧栏标题动作可移动/复制设备；Editor 标题动作可返回侧栏或移到新窗口。
- **SSH 连接池**：按需持久通道，默认 4 条、可配 1–8；流式结果，不落远程临时文件；命令失败隔离；超时通道关闭；远程 worker 不发送终止信号（`src/ssh/ssh-transport.js:24-80`、`src/ssh/dispatcher.sh`）。
- **残留进程保护**：断连后确认同一服务器有 5 个未上报的采集进程仍存活时，暂停监控并提供 PID 复制；确认后保持暂停并重置告警批次；进程校验只读（`src/ssh/ssh-process-guard.js`）。
- **恢复与刷新策略**：按 workspace 恢复侧栏设备标签，Editor 视图随 VS Code 恢复；启动恢复默认开；可选“仅可见时刷新”默认关。
- **首帧与重试**：等待 CPU/内存/磁盘/GPU 首个样本后再打开视图；已连接服务器复用缓存；断连图表冻结；自动 SSH 重试 10 秒倒计时；手动重试可采集一轮。
- **1.5.1**：`extensionKind: ["workspace"]`，Remote-SSH/WSL/容器首次安装运行在远端；检测“扩展装在本地但窗口是远程”并显示安装指引（`src/extension.js:244-249`）。
- **1.5.2**：当前用户进程启停时更新 GPU 归属边框；SSH 流量按服务器端采样时间计算，计数器缺失/超时后重置基线，避免假峰值；常见资源采集 10 秒、进程采集 20 秒超时，慢连接给 SSH 启动和用户身份查询更多时间；手动重试等待上一轮采集结束，暂停重试保留图表历史。

### 4.3 1.6.0：进程体系、采集策略与稳定性

- **繁体中文**：`src/i18n/catalogs.js`、`package.nls.zh-tw.json`、`README.zh-TW.md`。
- **自定义采集策略** `sysmonitor.collection`：`custom` 开关；`connectionTimeout`、`standardTimeout`、`extendedTimeout` 5–120 秒；`sshPoolSize` 1–8（`config-schema.js:21-27`、`collection-policy.js:4-9`）。
- **刷新间隔 1–60 秒**；磁盘容量查询遵循刷新间隔且至少间隔 10 秒。
- **进程当前 CPU**：每次采集内两次读取 `/proc/PID/stat`，间隔为刷新间隔的一半（最多 1 秒），替代 `ps` 的“进程启动以来平均 CPU”。
- **进程候选集**：在被监控机侧选 top 100 CPU（仅使用 CPU 的进程）、top 100 内存、top 100 GPU 显存、当前用户 tmux/screen 会话内最多 100 个程序，合并去重最多 400 个候选；各视图本地排序展示 top 100，会话程序即使不在 top 100 也保留；搜索只覆盖候选集，表尾脚注说明限制，进程总数仍显示全量（`process-snapshot.sh:86`、`101-109`）。
- **会话标签与终端**：当前用户 tmux/screen 进程显示会话名；标签/右键菜单可在集成终端打开会话；tmux 不切换窗口 attach，screen 用 `screen -x`；远程窗口/本地机用集成终端，本地窗口监控的服务器走 `ssh -t`。
- **进程显示偏好全局化**：单核/整机 CPU、内存大小/百分比、名称/命令展开列对所有视图同步；侧栏隐藏时不再保持加载，重新显示时恢复图表历史、当前页、选中设备；视图恢复搜索、排序、GPU 选择。
- **采集合并与按需**：CPU/内存/网络/磁盘 I/O 合并为一次请求；性能面板和状态栏都不显示的指标停止采集；关闭所有 GPU 显示时进程表也隐藏 GPU 信息和排序（`collection-demand.js`）。
- **同步展示**：按配置刷新间隔用最新可用快照统一更新；某模块首次采集失败时仍打开视图并显示可用指标和错误；采集错误在手动重试期间保持可见。
- **图表**：延迟样本平滑滚动、手动暂停保留缺口、自动恢复后重连有效点、GPU 历史跟随物理 GPU 而不是卡号。
- **GPU**：按计算进程是否存在判定空闲，而不是利用率阈值；进程/归属查询失败时保留可用 GPU 测量，占用未知时显示 `--` 空闲数。
- **磁盘**：容量查询前先应用排除规则，避免被排除的 NFS 阻塞；过滤设置变化时刷新选中挂载；无挂载时仍显示磁盘 I/O，读写值放进信息弹层。
- **SSH 流量**：非标准端口、loopback 连接匹配改进；精确连接信息不匹配时回退到 SSH 服务端口 + 客户端地址；临时查询失败保留有效速率基线。
- **CPU 统计**：虚拟化主机上 guest CPU 只计一次（`linux-parsers.js:9` 注释与实现）。
- **缺失值**：查询缺少个别值时保留有效测量，不可用读数显示占位符。
- **设置体验**：自动保存不再抢输入焦点；文本框 blur 保存，开关/选择立即保存；保留其他视图的独立编辑；保存失败提供重试；多行磁盘排除字段自动扩展；点击遮罩不关闭设置。
- **工具栏**：按可用宽度逐步折叠到溢出菜单。
- **超时**：有系统 `timeout` 时通过它限制命令，超时/取消能连同子进程一起停止；没有 `timeout` 的服务器会提示远程命令可能残留（`dispatcher.sh`、`i18n` 的 `remoteTimeoutUnavailable`）。
- **错误可见性**：SSH 配置权限/IO 错误不再显示空服务器列表；SSH 连接异常退出时显示错误；`ss` 不支持 `-H`、内核无 `MemAvailable`、BusyBox `ps` 都有回退或明确提示。
- **配置**：设置按 User 级跨窗口生效；重命名设置自动迁移（`showVirtualFs` → `hideVirtualFs`，`hiddenGroups.system` → `cpu`/`memory`，见 `upgrade-config.js:11-24`）；要求 VS Code 1.85+。
- **调度**：按刷新周期调度，避免时间抖动跳过轮次；暂停/恢复/重连后首个速率和 CPU 不再按整个暂停时长平均；远程网络/磁盘 I/O 速率按服务器端采样时间计算。
- **连接**：暂停或“仅可见时刷新”时每服务器只保留一条 SSH 连接；连接异常退出显示 SSH 报错。
- **视图隔离**：切换设备时完全重置监控，GPU 选择不串台；刷新时 GPU 选择和进程表头点击不丢失；隐藏视图停止图表动画和不必要渲染；复制失败有提示；设备标签、右键菜单等支持键盘操作；收紧 Webview CSP。

### 4.4 1.6.1：稳定版修复（未进入 GitHub）

1.6.1 相对 1.6.0 的代码差异为 20 个文件、+191/−53，主要是：

- **磁盘容量采集修复**（Issue #6）：
  - `findmnt` 通过 `cat | findmnt "$@"` 管道读取 mount table，而不是 `--tab-file /proc/self/fd/0`；因为 Node 给子进程的 stdin 是 socket，Linux 无法通过 `/proc/self/fd/0` 重新打开（`src/collectors/disk-topology-collector.js:6-21`）。
  - `df` 非零退出时保留已测量挂载，不再因为某个路径权限失败丢掉整张磁盘卡（同文件 `collectDiskWithDf`）。
  - 默认排除容器 overlay 层（`overlay` 且挂载点不是 `/`），容器内 `/` 是 overlay 时仍显示（`src/domain/disk.js:34-45`）。
- **GPU 驱动卡死保护**：新增 `src/accelerators/nvidia-driver-watch.js`。`nvidia-smi` 超时后，先检查当前用户是否有处于 D 状态（不可中断睡眠）的 `nvidia-smi`；有则暂停新的 `nvidia-smi` 调用并报告驱动无响应，进程退出后自动恢复，避免每次刷新再留一个杀不掉的进程。
- **残留进程告警**：说明剩余进程处于不可中断睡眠时，任何信号都无法结束，通常意味着 GPU 驱动或存储无响应。
- **本地命令超时**：超时后不再等待无法退出的进程。
- **设置页页脚链接**：修复点击一次打开两次的问题。
- **叶子挂载点说明**：文案澄清。

### 4.5 Issue / PR 交叉验证

| 编号 | 状态 | 与代码的关系 |
|---|---|---|
| PR #1 | 已合并（2026-04-16） | 修复 `nvidia-smi` 超时导致 GPU 详情整体丢失；已包含在本地 v1.2.0 基线中 |
| PR #2 | 已关闭（GitHub 未记录 merge commit） | tmux/screen 会话查看；功能在 1.6.0 的会话标签与终端中实现，CHANGELOG 致谢 @Steve2457 |
| Issue #3 | 已关闭 | 内容未能获取（GitHub API 限流），未用于本报告结论 |
| Issue #4 | 已关闭 | 侧栏长时间隐藏后黑屏；1.6.0 通过移除 `retainContextWhenHidden`、按可见性暂停投递、ready 10 秒检查、重建后恢复状态解决 |
| PR #5 | 关闭未合并 | 提出同样的“按需重建 + 400ms 合并渲染”；维护者在新代码上重新实现，但**没有移植合并渲染**，因为 1.6.0 已改为每刷新周期推送一次、前端按数据源增量渲染 |
| Issue #6 | 已关闭 | 1.6.0 的两个磁盘回归：`findmnt` stdin socket 导致总是回退 `df`；`df` 任一失败丢整表；1.6.1 修复 |

### 4.6 已知问题与未决事项

- **GitHub 源码落后于 Marketplace**：`main` 是 1.6.0，1.6.1 的修复只存在于 VSIX/已安装扩展，仓库没有对应提交、tag 或 Release。想以 1.6.1 为基线，只能从 VSIX 解包或等上游推送。
- **1.6.0 的磁盘回归**：在 Remote-SSH 窗口或本地 Linux 上，`findmnt` 总是失败并回退 `df`；Docker overlay 挂载权限失败会让整张磁盘卡消失。1.6.1 已修复，但 1.6.0 用户仍会遇到。
- **测试覆盖缺口**：维护者在 Issue #6 中明确承认这两个磁盘回归“没有被自动化测试覆盖”。1.6.0 虽然有 444 个测试，仍漏掉了真实命令路径。
- **渲染合并未移植**：PR #5 的 400ms 合并渲染没有进入 1.6.0；官方改为每周期一次推送 + 前端增量渲染。对个人 fork 没有直接影响，但说明上游对“性能补丁”的取舍。
- **CPU 温度仍缺失**：1.6.1 全仓库没有 `hwmon`、`thermal_zone`、`cpuTemp` 相关代码。

## 五、个人改动与官方实现逐项对照

> 分类定义：A 官方完全解决，可放弃；B 官方部分解决，保留少量；C 官方未解决，建议保留；D 架构已变，需重写；E 独立个人定制；F 无保留价值/有副作用。

| 改动名称 | 原始问题 | 个人实现 | 官方现状（1.6.1） | 代码证据 | 分类 | 处理建议 |
|---|---|---|---|---|---|---|
| P01 CPU 温度 | CPU 卡无温度，hwmon/thermal 未利用 | 读 hwmon/thermal，白名单 + 最大值，UI 增加温度行 | 仍无 CPU 温度，只有 GPU 温度 | 个人 `extension.js:53-83,589,790-796,1722`；官方 `src/accelerators/nvidia-provider.js:24-32`、`monitor-view-model.js:70` | **C**（迁移按 **D** 重写） | 保留需求；改为在被监控机上运行的 collector，新增 view-model 字段 + 三语 i18n + 性能页一行；不要直接搬本地 `fs` 实现 |
| P02 采样生命周期 | 面板未开时状态栏无数据；GPU 回调丢失；`_resetTimer` 可能对 undefined 调 setInterval；无 dispose | `start()` 启动采样，`_tick` 与视图解耦，定时器统一重建，dispose 清理 | `MonitorSession.start()` 在激活时启动；`StatusBarController` 独立订阅视图模型；Webview 按可见性重建 | 个人 `extension.js:1618-1770,1983`；官方 `src/extension.js:188-225`、`status-bar-controller.js:90-131`、`webview-readiness.js:5-89` | **A** | 放弃个人补丁；升级后状态栏天然随会话更新 |
| P03 扩展身份 | 与上游同名同 publisher，无法区分；链接指向上游 | name/publisher/version/URLs/输出通道/状态栏/文档全部改名 | 仍为 `sysmonitor` / `LiChenxi` / 1.6.1，新增繁中 | 个人 `package.json:2-19`、`extension.js:1860,1872`；官方 `package.json:2-6`、`src/i18n/catalogs.js` manifest | **E** | 保留；在 1.6.1 的 i18n catalog + manifest 生成链上改，不要直接改 `package.nls.*`（会被 `npm run build` 覆盖） |
| P04 命令/视图/容器 ID | 与官方同 ID，双装冲突；视图命令指向同一容器 | 改为 `ssh-monitor.openPanel`、`ssh-monitor.panel`、`ssh-monitor-container` | 11 个命令、`sysmonitor.panel`、`sysmonitor.editor`、`sysmonitor-container`、约 29 处 context key | 个人 `package.json:43,51,54,62`；官方 `package.json:63,73,80`、`src/extension.js:16-27`、`action-visibility.js` | **E** | 保留；若双装，建议全量改 ID（约 90 处），否则 context key 仍会互相影响 |
| P05 GPU 两行布局 | 单行 flex，窄卡片功耗被截断，标签值不对齐 | `.gpu-stats` 改 column + space-between | 仍单行 flex；1.4.1 起 compact 模式隐藏标签，1.6 加 ⓘ 弹层 | 个人 `extension.js:467-468`；官方 `performance.mjs:151-158`、`webview.css:236-240` | **B** | 官方已解决可读性；如坚持两行，仅需在新 CSS 加 3 行覆盖，不要保留旧补丁 |
| P06 顶栏两列 grid | flex + spacer + 时间戳 + 右组，窄栏换行/挤压 | grid 两列 + left/right 包裹 + 312px 媒体查询 | 1.6.1 也有 `topbar-left/right` + `space-between` + `wrap-groups` + JS 宽度测量 | 个人 `extension.js:383-390,543-550`；官方 `webview-html.js:30-38`、`webview.css:51-53,105-107` | **B** | 放弃个人 grid，采用官方响应式结构；只保留“隐藏时间戳”的偏好（见 P07） |
| P07 隐藏更新时间 | 窄栏占用宽度；个人不需要 | 删除 `#updated`、赋值和 `updAt` | 仍保留 `updated` + `updatedAt` 三语 | 官方 `webview-html.js:38`、`performance.mjs:9`、`catalogs.js:47/258/469` | **E** | 保留偏好；新代码删 1 个 span、1 行赋值、3 个 i18n key（或保留 key 不用） |
| P08 版权区简化 | fork 中链接指向上游，点击会装错版本；署名不代表个人构建 | 单行 `SSH Monitor · v… · MIT` | 仍为上游作者 + Marketplace/Open VSX/GitHub 链接 | 个人 `extension.js:574`；官方 `webview-html.js:84`、`webview.css:130-132` | **E** | 保留；建议加一行 “Based on System Monitor by Li Chenxi” 以满足溯源和礼貌 |
| P09 启动引导 | 提示写上游 ID 到 `remote.SSH.defaultExtensions`，fork 会装错/装不上 | 一次性提示在远程 Linux 扩展主机安装 VSIX；移除自动写入 | 设置页提供 default-extension 动作，仍写自身 ID；不适用于 VSIX fork | 个人 `extension.js:1878-1898`；官方 `ssh-default-extensions.js:13-15`、`monitor-view-host.js:270-282` | **E** | 保留但改为设置页提示/按钮，避免激活弹窗；同时改写或隐藏官方 default-extension 动作 |
| P10 `extensionKind` | 缺该字段，Remote-SSH 可能本地激活，读错平台 | `["workspace"]` | 1.5.1 起相同；额外识别 localInRemoteWindow 并给安装指引 | 个人 `package.json:20-22`；官方 `package.json:56-58`、`src/extension.js:244-249` | **A** | 放弃个人补丁，使用官方实现 |
| P11 状态栏显隐 | 无条件 `bar.show()`，关闭状态栏仍占位 | 删除 show，由 `updateBar` 按文本 show/hide | `StatusBarController.update()` 同样按文本 show/hide | 个人 `extension.js:1863-1869,1932-1946`；官方 `status-bar-controller.js:119-127` | **A** | 放弃个人补丁 |
| P12 `deactivate` 清理 | `deactivate()` 为空，provider/定时器不释放 | `_activeProvider` + dispose provider/bar | `context.subscriptions` dispose session/provider/config store，deactivate flush 配置 | 个人 `extension.js:1986-1992`；官方 `src/extension.js:204-209,253-256` | **A** | 放弃个人补丁 |
| P13 文档/CHANGELOG | 上游 README 是 Marketplace 安装说明，fork 不适用；贡献者名单不属于个人构建 | README 中英文 rebrand + VSIX 步骤 + 命名空间说明；CHANGELOG 1.2.1；本地截图 | README 1.6.x 重写，新增繁中，仍 Marketplace 安装 | 个人 `README.md`、`README.zh-CN.md`、`CHANGELOG.md`；官方 `README.md`、`README.zh-TW.md` | **E** | 基于 1.6.1 文档重写，不要 merge；补充多服务器/进程/采集策略新功能 |
| P14 CPU 温度测试 | 无自动化覆盖，易回归 | vm + fake fs 的 11 个断言 | 31 个测试文件/444 个测试，使用 `node:test` + fake vscode/fs；无 CPU 温度测试 | 个人 `test/test-cpu-temperature.js:1-38`；官方 `test/*.test.js` | **C** | 重写为 collector 级测试，覆盖本地 Linux、远程 dispatcher、无传感器、多 socket、非法值 |
| P15 VSIX 产物 | 1.2.0/1.2.1 包都含定制，但 1.2.0 manifest 仍写 1.2.0，无法追溯 | `release/*.vsix` | 官方 `scripts/package.js` + `npm run package`；1.6.1 官方构建 | 个人 `release/`；官方 `scripts/package.js` | **F** | 归档或删除；升级后重新打包并记录基线 commit/VSIX 哈希 |
| P16 `retainContextWhenHidden` | 未改动，仍开启；长隐藏后侧栏黑屏的直接条件 | 保留 `{ retainContextWhenHidden: true }` | 1.6.0 起移除，按可见性重建 + ready 10 秒检查 | 个人 `extension.js:1978-1981`；官方 `src/extension.js:58`、`webview-readiness.js:5-89`；Issue #4/#5 | **F** | 升级时必须删除；不要把旧行为带进新基线 |

### 5.1 分类汇总

| 分类 | 数量 | 项目 |
|---|---:|---|
| A 官方完全解决 | 4 | P02、P10、P11、P12 |
| B 官方部分解决 | 2 | P05、P06 |
| C 官方未解决 | 2 | P01、P14 |
| D 架构变化需重写 | 0（P01 迁移时按 D 处理） | — |
| E 独立个人定制 | 6 | P03、P04、P07、P08、P09、P13 |
| F 无保留价值/副作用 | 2 | P15、P16 |

> 合计 16 项。P12 虽可并入 P02，但在对照表中单列，故 A 计 4 项。

### 5.2 改动重叠度量化

- **按版本台阶**：1.4.0→1.5.0（含 1.4.1/1.4.2）48 文件、+5,933/−1,117；1.5.0→1.5.2 64 文件、+4,560/−2,228；1.5.2→1.6.0 138 文件、+16,803/−6,332，另有 1.6.0→1.6.1 的 20 文件、+191/−53。个人定制基于 1.2.0，跨过了全部阶段。
- **按文件**：个人 7 个改动文件中，`extension.js` 被官方拆成 61 字节入口 + `src/` 约 10,463 行；`package.json` 的配置段改为由 `config-schema.js` 生成；`package.nls.*` 改为由 `i18n/catalogs.js` 生成；`README`/`CHANGELOG` 被整体重写。**可直接应用的 hunk 为 0。**
- **按代码**：个人 387 行 `extension.js` 改动中，只有 `getCpuTemperature()` 的传感器选择逻辑和几段 CSS 有复用价值；provider/activate/Webview HTML 全部需要按 1.6.1 的模块边界重写。
- **按分类**：A 4 项可直接放弃；B 2 项官方已解决主要问题，只保留可选样式；C 2 项需要重写；E 6 项是品牌/偏好，需机械替换或小改；F 2 项直接删除。**没有一项可以原样迁移。**

## 六、建议保留、删除或重新实现

### 6.1 保留（在 1.6.1 上重新实现）

1. **CPU 温度**：作为 CPU collector 的附加字段或独立 sensor collector，经 `commandRunner` 在被监控机执行；本地 Linux、Remote-SSH、本地窗口多服务器三条路径共用。
2. **个人品牌**：`ryjs140.ssh-monitor` 身份、显示名、输出通道、状态栏兜底文本、README/CHANGELOG。
3. **GPU 两行右对齐**：如果确实喜欢，作为 3 行 CSS 覆盖保留；否则接受官方 compact + ⓘ。
4. **隐藏“更新于”时间戳**：删 HTML 一行、渲染一行、三语 key。
5. **版权区简化**：保留 MIT 署名和一行上游溯源。
6. **VSIX 安装引导**：改为设置页提示，不再激活弹窗。

### 6.2 删除（不再迁移）

1. P02 采样生命周期补丁：官方 `MonitorSession` + `StatusBarController` 已完整解决。
2. P10 `extensionKind`：官方已内置，且有更完整的 localInRemoteWindow 判断。
3. P11 状态栏显隐：官方 `StatusBarController` 已按文本 show/hide。
4. P12 `deactivate` 清理：官方统一 `context.subscriptions` + flush。
5. P06 顶栏 grid：官方响应式结构更稳，保留个人 grid 会与 `wrap-groups` 冲突。
6. P15 旧 VSIX：不可追溯，重新打包。
7. P16 `retainContextWhenHidden`：已知黑屏条件，必须删除。

### 6.3 重新实现（不能直接搬）

1. **CPU 温度**：从“本地 `fs` 读取”改为“collector 命令 + 解析”；否则本地窗口监控远程服务器时会读 Windows。
2. **品牌替换**：从“直接改 `package.json`/`package.nls.*`”改为“改 `src/i18n/catalogs.js` + manifest 生成链”，否则 `npm run build` 会覆盖。
3. **ID 隔离**：从 3 个 ID 扩展到 11 个命令、editor panel、context key；建议一次性全改，避免双装暗坑。
4. **启动引导**：从激活弹窗改为设置页按钮/说明，和官方 `monitor-view-host` 的 `installSshDefaultExtension` 流程对齐。
5. **CPU 温度测试**：从源码字符串截取改为 collector 接口测试，配 fake command runner 和 fake `/sys` 读取器。

## 七、风险、兼容性与技术债

### 7.1 高优先级风险

1. **1.6.1 源码不在 GitHub**：无法用 commit 追溯，无法 `git diff` 审阅；只能从已安装 VSIX 或 Marketplace 包提取。若直接以 1.6.1 为基线，需记录 VSIX 版本/哈希，并注意上游后续推送可能重写历史。
2. **`retainContextWhenHidden` 黑屏**：个人版本仍保留，长隐藏后侧栏可能停止更新/黑屏，只能重载窗口。升级到 1.6.1 会自然修复，但**不要把这个选项带过去**。
3. **始终采样带来的同步阻塞**：个人 `start()` 让 `_tick` 每 2 秒执行 `execSync('ss ...')`、同步磁盘/GPU 读取，面板关闭时也跑。迁到官方异步 collector 后应彻底删除该路径，避免把性能问题带进新版本。
4. **配置命名空间共用**：`sysmonitor.*` 在双装时共享；官方新增 `collection`、`servers`、`display.hiddenGroups` 等键，个人旧设置可能被官方迁移逻辑改写（`showVirtualFs` → `hideVirtualFs`）。升级前备份 `settings.json`。

### 7.2 兼容性

- **VS Code 引擎**：个人 `^1.70.0`，官方 1.6.1 `^1.85.0`；升级后旧版 VS Code 无法安装。
- **Node/构建**：官方需要 `npm run build` 生成 `package.json` 配置段、`package.nls.*`、`src/view/assets/i18n.mjs`、`metric-playback.mjs`、`protocol.mjs`、`device-id.mjs`；直接改生成文件会在下次 build 被覆盖。
- **设置迁移**：官方 `upgrade-config.js` 只处理 `disk.showVirtualFs` 和 `display.hiddenGroups.system`；`sysmonitor.timeouts` 在 1.6.1 中没有迁移代码（1.2.0 也没有该设置，对个人无影响）。
- **扩展 ID**：个人 `ryjs140.ssh-monitor` 与官方 `LiChenxi.sysmonitor` 不同，可并存；但视图容器标题、设置标题、状态栏 tooltip 会同时出现两个相似入口。

### 7.3 技术债

- 个人定制没有提交、没有 tag、没有 CI；唯一可追溯物是两个 VSIX，其中 1.2.0 包的版本号还是 1.2.0。
- `test/test-cpu-temperature.js` 依赖 `extension.js` 的函数名和源码位置，任何重构都会失效。
- 个人 `extension.js` 1,992 行，无模块边界；官方 10,463 行 `src/` + 444 个测试，继续在旧文件上补功能会放大维护成本。
- 个人 README 仍写“刷新间隔 1/2/5/10 秒”，官方 1.6.1 已支持 1–60 秒；升级后文档会过时。
- 个人 GPU 两行布局与官方 compact 模式是两套表达，长期维持需要每次改 GPU 卡片 CSS 时同步。

## 八、升级方案比较与推荐

### 8.1 方案对比

| 方案 | 做法 | 工作量 | 风险 | 长期维护成本 | 适用 |
|---|---|---:|---|---|---|
| A 直接用官方 1.6.1 | 卸载/停用个人 fork，安装官方；迁移设置 | 约 0.5 人日 | 低；失去 CPU 温度、品牌、UI 偏好 | 0 | CPU 温度不是刚需，或愿意向上游提 PR |
| B 以 1.6.1 为基线做最小 fork | 从 1.6.1 源码重建，只迁 4 类定制 | 3–4.5 人日 | 中；源码 provenance、品牌替换面、CPU collector 重写 | 低–中；每次上游发版重放 5 个左右补丁 | 需要保留个人品牌 + CPU 温度 |
| C 在现有 1.2.1 上合并官方 | 把 49 个提交合进旧单文件 | 5–8 人日 | 高；`extension.js` 100% 重写，package/i18n 冲突，回归面大 | 高；旧架构与官方模块长期分叉 | 不推荐 |

### 8.2 推荐：方案 B（最小 fork）

**理由**：

1. 官方已经覆盖或使个人 16 项中的 8 项可以放弃/仅需少量覆盖（A 4 + B 2 + F 2），其余 6 项是独立品牌/UI/引导定制，真正需要新写代码的只有 CPU 温度。
2. 个人真正的差异化只剩 **CPU 温度、品牌、三项 UI 偏好、VSIX 引导**；其中只有 CPU 温度需要写代码，其余是配置/样式/文案。
3. 在 1.2.1 上合并官方需要重写 99% 的 `extension.js`，工作量不低于重建，还会保留旧架构的同步采集和 `retainContextWhenHidden` 技术债。
4. 1.6.1 已修复 1.6.0 的磁盘回归和 GPU 驱动卡死，作为基线比 1.6.0 更稳。

**若 CPU 温度不是刚需**：直接选方案 A。个人 fork 的边际价值只剩品牌和少量 UI 偏好，不值得每版重放补丁；可以把 CPU 温度作为 feature request 提给上游，或单独维护一个很小的 patch。

### 8.3 方案 B 的实施步骤与工作量

| 阶段 | 内容 | 预计 |
|---|---|---:|
| 0. 冻结现状 | 为当前工作区建临时分支/标签，记录 `git diff` 哈希和两个 VSIX 哈希（只记录，不修改业务代码） | 0.25 人日 |
| 1. 导入 1.6.1 基线 | 从已安装 VSIX 解包或等上游推送；建立干净仓库；`npm ci && npm run check` 通过 | 0.5 人日 |
| 2. 品牌与 ID | 改 `package.json` 身份字段、`src/i18n/catalogs.js` manifest、命令/视图/容器 ID、输出通道/状态栏文案；`npm run build` 后再打包 | 0.5–1 人日 |
| 3. CPU 温度 | 新增 sensor collector（或扩展 resource collector 命令组）+ 解析 + view-model 字段 + 性能页一行 + 三语 i18n + collector 测试 | 1–1.5 人日 |
| 4. UI 偏好 | GPU 两行 CSS 覆盖、隐藏 `#updated`、版权区单行 + 溯源 | 0.25–0.5 人日 |
| 5. 安装引导与文档 | 设置页 VSIX 提示、README/CHANGELOG 重写、截图更新 | 0.5 人日 |
| 6. 真机验证 | Remote-SSH（有/无 NVIDIA、有/无 hwmon、Docker overlay）、本地 Linux、双装冲突、设置迁移 | 0.5–1 人日 |
| **合计** |  | **3–4.5 人日** |

若要求“与官方完全隔离的 ID 命名空间”（11 个命令 + editor panel + 29 处 context key），再加 0.5–1 人日。

### 8.4 不建议的做法

- **不要把 1.2.1 的 `extension.js` 直接覆盖到 1.6.1**：官方入口只有 61 字节，覆盖会丢掉整个 `src/` 架构。
- **不要保留 `retainContextWhenHidden`**：Issue #4 已给出复现和根因，官方 1.6.0 的修复就是移除它。
- **不要直接把个人 `package.nls.*` 合并进 1.6.1**：这些文件由 `scripts/build-translations.js` 生成，下次 build 会被覆盖。
- **不要在未确认 1.6.1 源码来源的情况下直接发布**：记录 VSIX 版本/哈希，避免“1.6.1 + 未知补丁”的不可复现构建。

## 九、附录：核查方法与未确认事项

### 9.1 核查方法

- 本地：`git status`、`git log --all --graph`、`git diff`、`git diff --numstat`、`git show HEAD:package.json`、VSIX 解包比对。
- 官方：`git clone` 到独立审计目录；`git log --reverse`、`git diff --shortstat`、`git diff --numstat`、源码逐文件阅读；`git ls-remote` 确认 refs。
- 1.6.1：读取本机已安装扩展目录，`git diff --no-index` 对比 1.6.0 `src/`，语义对比 `package.json` 配置/命令。
- Issue/PR：GitHub API + 网页抓取，核对 #4、#5、#6 的描述、维护者回复和关闭状态；#3 因 API 限流未获取正文，未用于结论。

### 9.2 无法确认/需标注的事项

1. **UI 改动的真实意图**：仓库没有个人提交说明，P05–P08 的“原始问题”是从代码结构和窄宽度行为推断，不排除纯审美偏好。
2. **个人 VSIX 是否安装在远程主机**：本机只查到官方 1.6.1；Remote-SSH 的远端扩展目录不在本机，无法确认个人 fork 是否仍装在服务器。
3. **Issue #3 的内容**：GitHub API 返回 403 限流，未读取正文；未将其纳入官方改动清单。
4. **1.6.1 是否会推送到 GitHub**：截至 2026-12-11，`main` 仍为 1.6.0；上游是否补推、何时补推未知。
5. **个人定制是否还有未落盘的历史版本**：当前只能以工作区 diff 和两个 VSIX 为准；更早的中间版本无法还原。

### 9.3 关键文件索引

| 内容 | 本地路径 |
|---|---|
| 个人改动全量 diff | `git diff`（工作区） |
| CPU 温度实现 | `extension.js:53-83`、`589`、`790-796`、`1722` |
| 采样生命周期 | `extension.js:1618-1770`、`1925-1930`、`1983` |
| 品牌/ID | `package.json:2-22`、`43`、`51`、`54`、`62`；`package.nls*.json` |
| UI 偏好 | `extension.js:383-390`、`467-468`、`574` |
| 启动引导 | `extension.js:1878-1898` |
| CPU 温度测试 | `test/test-cpu-temperature.js` |
| 官方 1.6.0 源码 | 审计临时目录 `audit/official`（非项目目录） |
| 官方 1.6.1 源码 | `C:\Users\GFY\.vscode\extensions\lichenxi.sysmonitor-1.6.1` |

---

**审计结论**：当前个人版本的核心价值是 CPU 温度和品牌身份，而不是那些已经被官方解决的工程补丁。继续在 1.2.1 上维护会同时承担旧架构的同步采集、黑屏风险和上游 1.6.x 的功能差距；以 1.6.1 为基线做最小 fork，是成本、风险和功能三者最平衡的方案。
