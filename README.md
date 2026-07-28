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
