# SSH Monitor

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

个人维护的 VS Code 扩展，主要用于 **Windows VS Code 通过 Remote SSH 监控 Linux 主机**。也支持 WSL、Dev Container 和本地 Linux。本 fork 基于 [System Monitor](https://github.com/lcx-0504/sysmonitor)。

![性能面板](./screenshots/perf.png)

## 功能

| 类别 | 详情 |
|------|------|
| **CPU** | 使用率、1/5/15 分钟负载均值、核心数、迷你折线图 |
| **内存** | 已用 / 可用 / 总计、迷你折线图 |
| **磁盘** | 挂载点进度条，实时读写速率及迷你图表，可配置过滤 |
| **网络** | 服务器上传下载速率、迷你折线图 |
| **SSH 流量** | 你的 SSH 连接的上传下载 |
| **GPU** | NVIDIA 利用率、显存、温度、功耗（多卡支持） |
| **空闲 GPU 选择器** | 选取空闲卡，一键复制 `CUDA_VISIBLE_DEVICES` |
| **进程管理器** | CPU / 内存 / GPU 排序，搜索，右键复制单元格、整行或 PID |
| **状态栏** | 可配置位置、优先级和显示指标 |
| **设置** | 内置设置面板，实时预览，无需编辑 JSON |
| **国际化** | 中文 / 英文自动识别 |

### 进程管理器

![进程管理器](./screenshots/procs.png)

- 按 **CPU**、**内存** 或 **GPU** 排序
- 搜索进程名、PID、用户或命令（`GPU0` / `#0` 语法按卡筛选）
- 右键菜单：**复制单元格** / **复制整行**（命令列完整复制）/ **复制 PID**

### 设置面板

![设置](./screenshots/settings.png)

- **刷新间隔** — 1秒 / 2秒 / 5秒 / 10秒
- **状态栏** — 开关、位置（左/右）、优先级、选择显示指标
- **磁盘过滤** — 默认 / 更多 / 全部 / 自定义（排除 FS 类型、路径前缀、虚拟文件系统）
- **显示** — 开关迷你折线图，图表时长（1–30 分钟）

## 快速开始

1. 在仓库根目录运行 `npx @vscode/vsce package` 生成 VSIX。
2. 在 VS Code 中运行 **Extensions: Install from VSIX...** 并选择生成的文件。使用 Remote SSH 时，请将扩展安装到远程扩展主机。
3. 连接到 **Linux** 工作区（**Remote-SSH**、**WSL**、**Dev Container** 或本地 Linux）。状态栏指标会自动启动，无需先打开面板。

> **注意**：被监控系统必须是 **Linux**。远程连接（SSH / WSL / Dev Container）时，扩展在 workspace 扩展主机中运行。本地 Linux 上直接读取系统信息。在非 Linux 本地机器上，扩展会提示将 VSIX 安装到远程扩展主机。

此 fork 的完整 Extension ID 为 `ryjs140.ssh-monitor`，与上游扩展身份相互独立。

### 首次启动

- **Windows / 本地非 Linux**：扩展会提示将 VSIX 安装到 Remote SSH 的 Linux 扩展主机。`remote.SSH.defaultExtensions` 安装的是 Marketplace 版本，因此本地构建请使用**从 VSIX 安装...**。
- **本地 Linux**：扩展立即激活并监控本地系统。

## 配置

所有设置都可通过 SSH Monitor 面板中的**设置**按钮操作。为兼容现有用户，设置 namespace 仍为 `sysmonitor.*`。也可直接编辑 `settings.json`：

```jsonc
{
  "sysmonitor.refreshInterval": 2,
  "sysmonitor.statusBar": {
    "barEnabled": true,
    "alignment": "left",
    "priority": 10,
    "cpu": true,
    "ram": true,
    "net": "both",
    "ssh": true,
    "gpu": {
      "summary": true,
      "mode": "all",
      "metric": "both",
      "skipIdle": false
    }
  },
  "sysmonitor.disk": {
    "mountFilter": "default",
    "hideParentMounts": true
  }
}
```

### GPU 状态栏模式

| 模式 | 说明 |
|------|------|
| `"off"` | 不显示单卡信息 |
| `"all"` | 显示所有卡 |
| `"first"` | 显示前 N 张卡（`"firstN": 4`） |
| `"specify"` | 显示指定卡（`"cards": [0, 1, 3]`） |
| `"my"` | 仅显示你的进程正在使用的卡 |

### 磁盘过滤模式

| 模式 | 说明 |
|------|------|
| `"default"` | 排除 vfat、虚拟文件系统和常见系统路径 |
| `"more"` | 仅排除虚拟文件系统 |
| `"all"` | 显示全部（含虚拟文件系统） |
| `"custom"` | 自定义排除 FS 类型、路径前缀和虚拟 FS |

## 依赖

- Linux（远程或本地）
- NVIDIA GPU 监控需要 `nvidia-smi`
- SSH 流量监控需要 `ss`（仅远程连接）

## 许可

[MIT](LICENSE)
