# EnhancedTextSelectionMenu

> 单文件 Tampermonkey / Violentmonkey 用户脚本：选中文本后直接搜索、复制、打开链接、搜图或翻译。

[![check](https://github.com/LceAn/EnhancedTextSelectionMenu/actions/workflows/check.yml/badge.svg)](https://github.com/LceAn/EnhancedTextSelectionMenu/actions/workflows/check.yml)
[![Userscript](https://img.shields.io/badge/userscript-Tampermonkey%20%7C%20Violentmonkey-orange.svg)](ETSMenu_v1.1.1.user.js)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[English](README.md) · 简体中文

EnhancedTextSelectionMenu（ETSMenu）是一个面向日常阅读和资料查找的浏览器用户脚本。在任意页面上选中一段文字，就会弹出一个小菜单，把最常用的后续操作集中在一起，省去手动复制、新开标签页、粘贴的步骤。整个脚本就是一个无依赖的 `.user.js` 文件，把文件内容粘贴进用户脚本管理器即可使用。页面菜单为中文界面，内置百度、必应和谷歌，还可以添加自己的搜索引擎。

## 功能特性

- 鼠标划词或用 Shift 加方向键选择文本后显示菜单。菜单支持固定和跟随选区两种位置，会跳过输入框和可编辑区域。
- **搜索**：用当前搜索引擎搜索选中文本（默认百度，可在设置中切换必应、谷歌），搜索词统一做 URL 编码。
- **复制**：通过 `GM_setClipboard` 复制选中文本，并短暂显示“已复制”提示。
- **打开链接**：识别 `http(s)://` 链接、`www.` 开头的域名，以及带常见后缀的裸域名（`.com`、`.cn`、`.org`、`.net`、`.info`、`.tv`、`.cc`、`.gov`、`.edu`）；没有协议时默认补上 `https://`；未识别到链接时给出提示。
- **搜图**：用 Google 图片搜索选中内容（选中为空时打开 Google 图片首页）。
- **翻译**：用 Google 翻译打开选中文本，源语言自动检测，目标语言为简体中文。
- 搜索引擎设置通过用户脚本管理器存储（`GM_setValue` / `GM_deleteValue`），支持保存与重置。
- 外部页面统一在新标签页打开，并带上 `noopener,noreferrer`。
- 在所有 `http://` 和 `https://` 页面、`document-end` 时机运行。

## 快速开始

1. 在浏览器中安装 Tampermonkey 或 Violentmonkey。
2. 新建一个用户脚本。
3. 将 `ETSMenu_v1.1.1.user.js` 的全部内容粘贴到编辑器中并保存。
4. 在任意 HTTP/HTTPS 页面选中一段文本，菜单会出现在页面左上方。

脚本声明了 `GM_setValue`、`GM_getValue`、`GM_deleteValue`、`GM_setClipboard` 和 `GM_registerMenuCommand` 权限，首次安装时用户脚本管理器会请求确认。

## 使用

### 菜单操作

| 操作 | 作用 |
| --- | --- |
| 搜索 | 用当前搜索引擎打开 URL 编码后的选中文本 |
| 复制 | 通过 `GM_setClipboard` 复制选中文本，并提示“已复制” |
| 打开链接 | 从选中文本中提取第一个 URL 或域名并打开（默认 HTTPS） |
| 搜图 | 用 Google 图片搜索选中内容；选中为空时打开 `https://www.google.com/imghp` |
| 翻译 | 用 Google 翻译打开选中文本，源语言自动检测，目标语言 `zh-CN` |

菜单默认距顶部 55 px、距左侧 20 px。开启 **跟随选区** 后，菜单优先出现在选区下方，空间不足时移到上方或可视范围内。滚动页面时自动关闭。

菜单打开时暂存这次选中的文字，点击按钮导致页面清空选区时仍可复制。按 `Esc`、点击菜单外或执行操作都会清除暂存内容。

### 搜索引擎设置

在用户脚本管理器中找到本脚本的菜单命令，选择**搜索引擎设置**。在弹出的面板中选择搜索引擎后，可以保存（以 `SearchAddress` 为键写入 `GM_setValue`）、重置（`GM_deleteValue`，恢复默认值）或关闭。

例如想搜自己的文档，可以填名称和 `https://example.org/search?q={q}`，点 **添加引擎** 后再点 **保存**。只填可信的 HTTPS 地址，保留一个 `{q}` 占位符。点击搜索时才会将选中文字编码后传给该地址。最多加入 24 个自定义引擎，选中后可移除。勾选 **在此站点停用** 只对当前主机名生效。站点列表、菜单位置和自定义引擎由管理器存放在 `ETSMenuPreferences` 中，恢复默认会一并清除。

| 搜索引擎 | 搜索地址前缀 |
| --- | --- |
| 百度 | `https://www.baidu.com/s?wd=` — 默认 |
| 必应 | `https://www.bing.com/search?q=` |
| 谷歌 | `https://www.google.com/search?q=` |

另一个管理器命令**作者主页**会在新标签页打开作者站点（`https://www.lcean.com`）。

## 项目结构

```text
EnhancedTextSelectionMenu/
├── ETSMenu_v1.1.1.user.js      # 用户脚本本体（元数据 @version 1.3.0）
├── .github/workflows/check.yml # CI：node --check
├── CHANGELOG.md
├── ROADMAP.md
├── LICENSE
└── README.md / README.zh-CN.md
```

## 开发

```bash
node --check ETSMenu_v1.1.1.user.js
node --test
```

GitHub Actions 还会运行 `node --test`，覆盖选区丢失、Esc 关闭、位置、模板、站点停用和异常设置。

### 版本说明

为了与首个发布版本（2024-05-06）保持连续，文件名沿用 `v1.1.1`；脚本内的元数据声明为 `@version 1.3.0`，代码中也已包含 1.2.0 的维护修复（搜索词统一 URL 编码、识别到的域名默认走 HTTPS、重置使用 `GM_deleteValue`、`noopener,noreferrer`、精简 `@match` 规则）。详情见 [CHANGELOG.md](CHANGELOG.md)。

## 文档

- [CHANGELOG.md](CHANGELOG.md) — 版本与维护记录
- [ROADMAP.md](ROADMAP.md) — 未来更新计划

## 许可证

MIT — 见 [LICENSE](LICENSE)。
