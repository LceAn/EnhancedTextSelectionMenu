# EnhancedTextSelectionMenu

> A single-file Tampermonkey / Violentmonkey userscript that adds search, copy, open-link, image-search and translate actions to the text you select.

[![check](https://github.com/LceAn/EnhancedTextSelectionMenu/actions/workflows/check.yml/badge.svg)](https://github.com/LceAn/EnhancedTextSelectionMenu/actions/workflows/check.yml)
[![Userscript](https://img.shields.io/badge/userscript-Tampermonkey%20%7C%20Violentmonkey-orange.svg)](ETSMenu_v1.1.1.user.js)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

English · [简体中文](README.zh-CN.md)

EnhancedTextSelectionMenu (ETSMenu) is a browser userscript for everyday reading and research. Select a piece of text on any page and a small menu appears with the most common follow-up actions, so you do not need to copy the text, open a new tab and paste it manually. The script is a single dependency-free `.user.js` file; installing it means pasting one file into your userscript manager. The on-page interface is in Chinese and targets Chinese-reading users, with Baidu, Bing, Google and custom search providers.

## Features

- The popup appears at the top left or next to your selection. Shift + arrow keys work too. Editable fields are skipped.
- **Search** the selected text with the configured search engine (Baidu by default; Bing and Google selectable in settings). The search term is URL-encoded.
- **Copy** the selection to the clipboard through `GM_setClipboard` and show a short confirmation toast.
- **Open link**: detects `http(s)://` URLs, `www.` hostnames and bare domains with common TLDs (`.com`, `.cn`, `.org`, `.net`, `.info`, `.tv`, `.cc`, `.gov`, `.edu`); domains without a scheme are opened over `https://`. Shows a message when no link is found.
- **Image search** the selection on Google Images (opens the Google Images home page when the selection is empty).
- **Translate** the selection with Google Translate, source language auto-detected, target Simplified Chinese.
- Search engine setting stored through the userscript manager (`GM_setValue` / `GM_deleteValue`), with save and reset buttons.
- Opens external pages in a new tab with `noopener,noreferrer`.
- Runs at `document-end` on all `http://` and `https://` pages.

## Quick Start

1. Install Tampermonkey or Violentmonkey in your browser.
2. Create a new userscript.
3. Paste the full contents of `ETSMenu_v1.1.1.user.js` into the editor and save.
4. Select some text on any HTTP or HTTPS page; the menu appears near the top-left of the page.

The userscript requests the grants `GM_setValue`, `GM_getValue`, `GM_deleteValue`, `GM_setClipboard` and `GM_registerMenuCommand`. Your userscript manager will ask you to allow them on first install.

## Usage

### Menu actions

| Action | What it does |
| --- | --- |
| 搜索 (Search) | Opens the current search engine with the URL-encoded selection |
| 复制 (Copy) | Copies the selection with `GM_setClipboard` and shows "已复制" |
| 打开链接 (Open link) | Extracts the first URL or domain from the selection and opens it (HTTPS by default) |
| 搜图 (Image search) | Opens a Google Images search for the selection, or `https://www.google.com/imghp` if empty |
| 翻译 (Translate) | Opens Google Translate with the selection, auto-detected source, target `zh-CN` |

The default position is 20 px from the left and 55 px from the top. Choose **跟随选区** to place the menu above or below the selection, within the visible viewport. Scrolling dismisses it.

The menu remembers the selected text while it is open, so a focus change cannot empty a copy action. Press `Esc`, click elsewhere or choose an action to clear the saved selection.

### Search engine settings

Open your userscript manager's commands for this script and choose **搜索引擎设置** (search engine settings). A panel lets you pick the engine, then save (`GM_setValue` under the key `SearchAddress`), reset (`GM_deleteValue`, which restores the default) or close it.

To search your own documentation, enter a name and an HTTPS template such as `https://example.org/search?q={q}`. Choose **添加引擎**, then **保存**. The selected text is encoded into one `{q}` marker only after you click Search. Use a trusted destination. You can remove any of the 24 custom entries. Check **在此站点停用** to pause on this exact hostname. These preferences live in `ETSMenuPreferences`. Reset clears custom entries, site exclusions and placement along with the engine choice.

| Engine | Search URL prefix |
| --- | --- |
| 百度 (Baidu) | `https://www.baidu.com/s?wd=` — default |
| 必应 (Bing) | `https://www.bing.com/search?q=` |
| 谷歌 (Google) | `https://www.google.com/search?q=` |

The second manager command, **作者主页**, opens the author's site (`https://www.lcean.com`) in a new tab.

## Project Structure

```text
EnhancedTextSelectionMenu/
├── ETSMenu_v1.1.1.user.js      # the userscript (metadata @version 1.3.0)
├── .github/workflows/check.yml # CI: node --check
├── CHANGELOG.md
├── ROADMAP.md
├── LICENSE
└── README.md / README.zh-CN.md
```

## Development

```bash
node --check ETSMenu_v1.1.1.user.js
node --test
```

GitHub Actions also runs `node --test` to check selection loss, dismissal, layout, URL templates, exclusions and invalid preferences.

### Versioning note

The file name keeps `v1.1.1` for continuity with the first published release (2024-05-06), while the metadata block inside the script declares `@version 1.3.0` and the file contains the 1.2.0 maintenance fixes (URL-encoding of search terms, HTTPS for detected domains, `GM_deleteValue` for reset, `noopener,noreferrer`, consolidated `@match` rules). See [CHANGELOG.md](CHANGELOG.md) for details.

## Documentation

- [CHANGELOG.md](CHANGELOG.md) — release and maintenance history (in Chinese)
- [ROADMAP.md](ROADMAP.md) — planned work (in Chinese)

## License

MIT — see [LICENSE](LICENSE).
