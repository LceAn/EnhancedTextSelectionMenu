# EnhancedTextSelectionMenu

一个 Tampermonkey / Violentmonkey 用户脚本。选中文本后可直接搜索、复制、识别链接、搜图或翻译。

## 安装

1. 安装 Tampermonkey 或 Violentmonkey。
2. 新建用户脚本。
3. 将 `ETSMenu_v1.1.1.user.js` 的内容粘贴并保存。

脚本匹配 HTTP 和 HTTPS 页面。搜索引擎可在用户脚本管理器的“搜索引擎设置”菜单中切换。

## 1.2.0 维护更新

- 修复设置窗口中重置搜索引擎会修改常量并报错的问题。
- 搜索词统一进行 URL 编码。
- 默认使用 HTTPS 打开识别到的域名。
- 补齐 `GM_deleteValue` 权限并减少重复匹配规则。
- 外部页面使用 `noopener,noreferrer` 打开。

## 校验

```bash
node --check ETSMenu_v1.1.1.user.js
```

---

## 仓库结构

- `.github/`
- `ETSMenu_v1.1.1.user.js`
- `README.md`

<!-- repo-readme-standard:v1 -->
## 仓库维护信息

- 项目类型：产品/工具
- 当前状态：本轮已整理（2026-07-28）
- 可见性：public
- 维护节奏：每月只选 1-2 个小更新
- 相关仓库：无已确认的重复仓库关系；如需合并请先核对功能边界。
- 维护边界：普通文档和代码更新可直接提交；归档、删除、历史重写或强制推送需单独确认。

## 许可

当前仓库未检测到根目录 `LICENSE`；使用或再分发前请先确认来源与许可边界。

---

## 文档

- [CHANGELOG.md](CHANGELOG.md) — 更新日志
- [ROADMAP.md](ROADMAP.md) — 未来更新计划
