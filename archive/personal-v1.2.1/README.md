# 个人版 v1.2.1 归档（2026-12-11）

本目录保存升级前的全部个人定制，确保可追溯、可恢复。归档分支和标签均只存在于本地仓库，未推送远端。

## 基线

- 基线提交：`cfb599bd7c0d116a89dda752961299a4f3ece7f4`（官方 v1.2.0）
- 个人源码提交：`c02fd3e`（`chore: archive personal v1.2.1 customizations`）
- 归档分支：`archive/personal-v1.2.1`
- 归档标签：`personal-v1.2.1-20261211`
- 版本号来源：工作区 `package.json` 的 `1.2.1`，不是官方发布版本，也不存在对应 Git 提交
- GitHub fork `ryjs140/ssh-monitor` 的 `main` 与官方 v1.2.0 是同一个提交，**没有个人提交**；全部定制原本只存在于未提交的工作区

## 内容清单

源码提交包含 8 个文件、+305/−249：

- `extension.js`（+208/−179）：CPU 温度、采样生命周期、品牌文案、GPU 两行布局、顶栏 grid、隐藏更新时间、版权区、启动引导、状态栏显隐、`deactivate` 清理
- `package.json`：`ssh-monitor` / `ryjs140` / `1.2.1`、`extensionKind`、命令与视图 ID
- `package.nls.json`、`package.nls.zh-cn.json`：显示名称与描述
- `README.md`、`README.zh-CN.md`：个人 fork 说明与 VSIX 安装步骤
- `CHANGELOG.md`：1.2.1 条目
- `test/test-cpu-temperature.js`（新增，39 行）：CPU 温度传感器选择测试

## 历史安装包

| 文件 | 大小 | SHA-256 |
| --- | ---: | --- |
| `vsix/ssh-monitor-1.2.0.vsix` | 43,585 字节 | `cbe67094350e8449c2a68f0b677ec13cb7e88ab457f578d506356668118a4a9c` |
| `vsix/ssh-monitor-1.2.1.vsix` | 43,711 字节 | `66d3b622ef8d50f983b880d95403cde4a6fb97cf456695e4e9cdbc34229a1eb5` |

两个包都已包含 `getCpuTemperature()` 和 `ssh-monitor.*` 标识；1.2.0 包的 manifest 版本仍是 `1.2.0`，不能仅靠版本号判断是否含定制。

## 恢复方式

```bash
# 从基线重建一个临时分支，再应用补丁
git switch -c recover/personal-v1.2.1 cfb599bd7c0d116a89dda752961299a4f3ece7f4
git apply --check archive/personal-v1.2.1/personal-v1.2.1.patch
git apply archive/personal-v1.2.1/personal-v1.2.1.patch
```

也可以直接检出归档分支：

```bash
git switch archive/personal-v1.2.1
```

补丁 SHA-256：`24cd2c5b829c4b79641fadff3dfa4071c41d45eac7a5d65b403821cda9794d5b`。

## 说明

- 归档分支保留原始目录结构，不包含 `release/` 下被 `.gitignore` 忽略的构建产物；历史 VSIX 已复制到本目录并强制纳入 Git。
- 审计报告位于 `docs/SystemMonitor-上游差异审计-2026-12-11.md`，未纳入归档分支提交，避免与后续升级文档混淆。
- 本归档只做保存，不修改任何业务逻辑。
