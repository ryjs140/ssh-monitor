# SSH Monitor 个人版

本文件只记录个人分发所需的基线、定制和同步方式，不替代官方文档。

## 版本与基线

| 项目 | 版本 / 提交 | 说明 |
|---|---|---|
| 官方仓库 | `https://github.com/lcx-0504/sysmonitor` | 当前 `main` 为 `7655643`（1.6.0，2026-11-16） |
| 官方稳定安装包 | Marketplace 1.6.1 | GitHub 尚无 1.6.1 提交或 tag，源码从本机安装目录提取 |
| 当前个人版 | `1.6.1-personal.2` | 基线为官方 1.6.0 完整开发树，叠加 1.6.1 修复与状态栏固定条目 ID 修复 |
| 旧个人版归档 | `archive/personal-v1.2.1` | 标签 `personal-v1.2.1-20261211`，补丁和旧 VSIX 均保存在该分支 |
| 归档补丁 SHA-256 | `24cd2c5b829c4b79641fadff3dfa4071c41d45eac7a5d65b403821cda9794d5b` | 对应 `personal-v1.2.1.patch` |

1.6.1 相对 1.6.0 只涉及 20 个源文件（+191/−53）并新增
`src/accelerators/nvidia-driver-watch.js`。安装包不含 `test/`、`scripts/` 和 `LICENSE`；
因此测试是按 1.6.1 源码行为重建的，不是 Marketplace 安装包自带的官方测试。

## 安装

### 本地 VSIX

```powershell
code --install-extension .\release\ssh-monitor-1.6.1-personal.2.vsix
```

Remote-SSH 窗口需要把 VSIX 安装到远端扩展主机（在远程窗口的“扩展”视图选择“从 VSIX 安装…”，
或在本地执行 `code --remote ssh-remote+<主机> --install-extension <绝对路径>\ssh-monitor-1.6.1-personal.2.vsix`）；在本地窗口监控远程服务器时，则安装到本地
VS Code 即可。后台监控要求 SSH 连接不需要交互式密码、密钥口令或验证码。

### 覆盖旧个人版

扩展 ID 已从 `LiChenxi.sysmonitor` 改为 `ryjs140.ssh-monitor`。归档的 1.2.1 个人版使用同一 ID，
新包可以直接覆盖安装；升级后确认扩展列表只显示 `ryjs140.ssh-monitor@1.6.1-personal.2`。
若从更早的 `LiChenxi.sysmonitor` 版本升级，先在本地和每个远程主机上卸载旧扩展，再安装本包，
并从 `remote.SSH.defaultExtensions` 中删除 `LiChenxi.sysmonitor`（该设置会把官方扩展自动装到
每台远程主机）。否则两个扩展会各自创建一个状态栏监控项：官方扩展仍用无 id 的计数器编号，
在 Remote-SSH 窗口中与本地 UI 扩展的条目冲突而显示在右侧，看起来就是“左右各出现一个”。
配置命名空间仍为 `sysmonitor.*`，旧设置会继续生效。

## 个人定制清单

| 定制 | 实现 |
|---|---|
| CPU 温度 | 在官方资源采集的同一条 `sh` 命令中读取 hwmon 与 thermal zone；优先 CPU 驱动/标签，取所有 CPU 封装与核心的最高值，无传感器时为 `null`。没有新增定时器，也不做同步文件读取。 |
| 品牌与 ID 隔离 | 名称 `SSH Monitor`，发布者 `ryjs140`，扩展 ID `ryjs140.ssh-monitor`；命令、视图、容器、context key 和 workspaceState 使用 `ssh-monitor.*`。 |
| GPU 两行布局 | 温度和功耗改为上下两行，右对齐显示。 |
| 隐藏更新时间 | 顶栏不再显示 `updated` 时间，也不再把时间放入溢出菜单。 |
| 状态栏条目 ID | 用固定 id `statusBar` 创建状态栏项（VS Code 条目键为 `ryjs140.ssh-monitor.statusBar`），不再使用扩展宿主内的自增计数器编号；Remote-SSH 窗口中本地 UI 扩展宿主与远程工作区扩展宿主共用状态栏条目表，计数器编号会与本地扩展的条目冲突，导致“设置为左侧仍显示在右侧”。 |
| 底部信息 | 单行显示个人版版本、原作者归属、上游链接和 MIT 许可证。 |
| 安装说明 | 即本文的 VSIX 安装与覆盖说明。 |

以下旧补丁已由官方解决，不再迁移：旧的采样生命周期处理、`extensionKind`、状态栏显隐、
`deactivate` 清理、旧顶栏 grid、`retainContextWhenHidden`。界面布局和响应式逻辑以官方
1.6.1 为准。

## 代码提交

个人改动按主题拆分，便于未来逐项回滚或迁移：

- `feat(brand): isolate SSH Monitor extension identity`
- `feat(cpu): collect CPU temperature in resource samples`
- `feat(ui): add CPU temperature, two-line GPU stats and compact footer`
- `test(ui): lock personal layout invariants`
- `test(ssh): make timeout fallback fixture portable`
- `fix(status-bar): give the status bar item a fixed id`

## 上游同步

1. 拉取官方仓库：`git fetch upstream`
2. 以官方目标版本创建新分支，不要直接复用当前个人分支。
3. 逐条 cherry-pick 上面的个人提交；品牌提交先做，CPU 和 UI 提交随后。
4. 运行 `npm run build`、`node --test test/*.test.js`，再按需打包 VSIX。
5. 若官方已实现同一功能，优先采用官方实现并删除对应个人提交，不保留重复逻辑。

配置命名空间 `sysmonitor.*` 是兼容性约定的一部分；除非明确接受设置迁移，否则不要随扩展
ID 一起改名。

## 仓库规则

- `release/*.vsix` 纳入 git 版本管理：`.gitignore` 用 `release/*` 配合 `!release/*.vsix`，
  只放行 VSIX 安装包；`release/` 下的 `SHA256SUMS.txt` 与测试交付记录仍是本地文件，不纳入。

## 验证记录

- 全量测试：486 个测试，486 通过（WSL + 便携 Linux Node 20.19.5；新增 1 项状态栏固定 ID 回归测试）。
- VSIX 覆盖验证：在独立扩展目录先安装归档的 1.2.1，再安装本包；`code --list-extensions`
  只报告 `ryjs140.ssh-monitor@1.6.1-personal.2`。
- 新增 CPU 温度测试覆盖：多传感器选择、hwmon 优先于 thermal zone、无效值、缺失传感器、
  同一命令采集，以及多服务器状态隔离。
- 实机限制：WSL 没有暴露可读的 CPU 温度传感器，真实采集返回 `null`；本地 Linux、Remote-SSH
  和本地窗口多服务器的实际温度读数需要在有传感器的目标机上复核。
