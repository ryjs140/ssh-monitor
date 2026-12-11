# SSH Monitor

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[中文说明](README.zh-CN.md)

A personal VS Code extension focused on monitoring Linux hosts from **Windows VS Code over Remote SSH**. It also works in WSL, Dev Containers, and local Linux. This fork is based on [System Monitor](https://github.com/lcx-0504/sysmonitor).

![Performance Tab](./screenshots/perf.png)

## Features

| Category | Details |
|----------|---------|
| **CPU** | Usage %, 1/5/15 min load, core count, sparkline chart |
| **RAM** | Used / Available / Total, sparkline chart |
| **Disk** | Mount points with progress bars, real-time R/W speed with sparkline, configurable filters |
| **Network** | Upload & download speed, sparkline charts |
| **SSH Traffic** | Upload & download through your SSH connection |
| **GPU** | NVIDIA utilization, VRAM, temperature, power draw (multi-GPU) |
| **GPU Picker** | Select idle GPUs, copy `CUDA_VISIBLE_DEVICES` with one click |
| **Process Manager** | Sort by CPU / RAM / GPU, searchable, right-click to copy cell, row, or PID |
| **Status Bar** | Customizable position, priority, and displayed metrics |
| **Settings** | Built-in settings panel with live preview — no JSON editing needed |
| **i18n** | Chinese & English, auto-detected |

### Process Manager

![Process Manager](./screenshots/procs.png)

- Sort by **CPU**, **RAM**, or **GPU** usage
- Search by process name, PID, user, or command (`GPU0` / `#0` syntax to filter by GPU card)
- Right-click context menu: **Copy Cell** / **Copy Row** (full command included) / **Copy PID**

### Settings Panel

![Settings](./screenshots/settings.png)

- **Refresh Interval** — 1s / 2s / 5s / 10s
- **Status Bar** — Toggle visibility, position (left/right), priority, choose which metrics to display
- **Disk Filter** — Default / More / All / Custom (exclude FS types, path prefixes, virtual FS)
- **Display** — Enable/disable sparkline charts, chart duration (1–30 min)

## Quick Start

1. Package this checkout as a VSIX with `npx @vscode/vsce package`.
2. In VS Code, run **Extensions: Install from VSIX...** and select the generated file. For Remote SSH, install it in the remote extension host.
3. Connect to a **Linux** workspace — **Remote-SSH**, **WSL**, **Dev Container**, or local Linux. Status bar metrics start automatically, even if the panel is not opened.

> **Note**: The monitored system must be **Linux**. On remote connections (SSH / WSL / Dev Container), the extension runs in the workspace extension host. On local Linux, it reads system information directly. On non-Linux local machines, it reminds you to install the VSIX in the remote Linux extension host.

This fork's Extension ID is `ryjs140.ssh-monitor`, separate from the upstream extension identity.

### First launch

- **Windows / local non-Linux**: The extension reminds you to install the VSIX in the Remote SSH Linux extension host. `remote.SSH.defaultExtensions` installs Marketplace versions, so use **Install from VSIX...** for this local build.
- **Local Linux**: The extension activates immediately and monitors the local system.

## Configuration

All settings are accessible via the **Settings** button in the SSH Monitor panel. The existing `sysmonitor.*` settings namespace is retained for compatibility. You can also edit `settings.json` directly:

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

### GPU status bar modes

| Mode | Description |
|------|-------------|
| `"off"` | No per-card stats |
| `"all"` | Show all cards |
| `"first"` | Show first N cards (`"firstN": 4`) |
| `"specify"` | Show specific cards (`"cards": [0, 1, 3]`) |
| `"my"` | Show only cards used by your processes |

### Disk filter modes

| Mode | Description |
|------|-------------|
| `"default"` | Excludes vfat, virtual FS, and common system paths |
| `"more"` | Only excludes virtual FS |
| `"all"` | Shows everything including virtual FS |
| `"custom"` | Configure FS type exclusions, path prefix exclusions, and virtual FS visibility |

## Requirements

- Linux (remote or local)
- NVIDIA GPU monitoring requires `nvidia-smi`
- SSH traffic monitoring requires `ss` (remote connections only)


## License

[MIT](LICENSE)
