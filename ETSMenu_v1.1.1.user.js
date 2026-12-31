// ==UserScript==
// @name         选中文本增强菜单
// @namespace    https://greasyfork.org/zh-CN/users/858044
// @version      1.3.0
// @description  选中文本后提供搜索、复制、打开链接、搜图和翻译操作。
// @author       LceAn
// @match        http://*/*
// @match        https://*/*
// @run-at       document-end
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_setClipboard
// @grant        GM_registerMenuCommand
// @license      MIT
// ==/UserScript==

(function () {
    'use strict';

    const SEARCH_KEY = 'SearchAddress';
    const DEFAULT_SEARCH = 'https://www.baidu.com/s?wd=';
    const SEARCH_ENGINES = [
        ['百度', DEFAULT_SEARCH],
        ['必应', 'https://www.bing.com/search?q='],
        ['谷歌', 'https://www.google.com/search?q='],
    ];

    const OPTIONS_KEY = 'ETSMenuPreferences';
    const host = window.location?.hostname || '';
    let settingsHost = null;

    function stored(key, fallback) {
        try { return GM_getValue(key, fallback); } catch { return fallback; }
    }

    function validProvider(name, template) {
        if (typeof name !== 'string' || !name.trim() || name.length > 28 || /[\x00-\x1f]/.test(name)) return false;
        if (typeof template !== 'string' || template.length > 2048 || /[\s\\]/.test(template)
            || template.split('{q}').length !== 2 || !/^https:\/\/[^/?#{}]+[/?#]/i.test(template)) return false;
        try {
            const url = new URL(template.replace('{q}', 'sample'));
            return url.protocol === 'https:' && !url.username && !url.password;
        } catch { return false; }
    }

    function preferences() {
        let raw;
        try { raw = JSON.parse(stored(OPTIONS_KEY, '{}')); } catch { raw = null; }
        const providers = [];
        for (const pair of Array.isArray(raw?.providers) ? raw.providers : []) {
            if (!Array.isArray(pair) || !validProvider(pair[0], pair[1])) continue;
            if (SEARCH_ENGINES.concat(providers).some(([name, url]) => name === pair[0] || url === pair[1])) continue;
            providers.push([pair[0], pair[1]]);
            if (providers.length >= 24) break;
        }
        return {
            providers,
            position: raw?.position === 'near' ? 'near' : 'fixed',
            excluded: Array.isArray(raw?.excluded) ? raw.excluded.filter(entry => typeof entry === 'string') : [],
        };
    }

    function searchUrl(template, text) {
        const query = encodeURIComponent(text.toWellFormed?.() ?? text);
        return template.includes('{q}') ? template.replace('{q}', query) : template + query;
    }

    function activeEngine(options) {
        const active = stored(SEARCH_KEY, DEFAULT_SEARCH);
        return SEARCH_ENGINES.concat(options.providers).find(pair => pair[1] === active) || SEARCH_ENGINES[0];
    }

    let config = preferences();

    function openExternal(url) {
        try {
            const target = new URL(url);
            if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) throw new Error();
            window.open(target.href, '_blank', 'noopener,noreferrer');
        } catch { showMessage('链接格式无效'); }
    }

    let menuSelection = '';

    function closeMenu() {
        menuSelection = '';
        menu.style.display = 'none';
    }

    function selectedText() {
        const text = window.getSelection()?.toString().trim() ?? '';
        return text.toWellFormed?.() ?? text;
    }

    function showMessage(message) {
        const box = document.createElement('div');
        box.textContent = message;
        Object.assign(box.style, {
            position: 'fixed',
            left: '50%',
            bottom: '24px',
            transform: 'translateX(-50%)',
            padding: '8px 14px',
            color: '#fff',
            background: '#202124',
            borderRadius: '4px',
            zIndex: '2147483647',
        });
        document.body.appendChild(box);
        window.setTimeout(() => box.remove(), 1400);
    }

    function extractUrl(text) {
        const match = text.match(/(?:https?:\/\/|www\.)[^\s<>"']+|(?:[a-z0-9-]+\.)+(?:com|cn|org|net|info|tv|cc|gov|edu)(?:\/[^\s<>"']*)?/i);
        if (!match) return null;
        return /^https?:\/\//i.test(match[0]) ? match[0] : `https://${match[0]}`;
    }

    const menu = document.createElement('div');
    menu.id = 'text-selection-menu';
    menu.setAttribute?.('aria-label', '划词操作');
    Object.assign(menu.style, {
        position: 'fixed',
        top: '55px', maxHeight: 'calc(100vh - 16px)', maxWidth: 'calc(100vw - 16px)',
        minWidth: '120px', overflow: 'auto', boxSizing: 'border-box',
        left: '20px',
        display: 'none',
        padding: '6px',
        background: '#fff',
        border: '1px solid #d0d5dd',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
        zIndex: '2147483646',
    });

    function addAction(label, action) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        Object.assign(button.style, {
            display: 'block',
            width: '100%',
            padding: '8px 12px', borderRadius: '7px', font: '14px/1.4 system-ui, sans-serif',
            border: '0',
            background: 'transparent',
            color: '#202124',
            textAlign: 'left',
            cursor: 'pointer',
        });
        button.addEventListener('mouseenter', () => { button.style.background = '#f2f4f7'; });
        button.addEventListener('mouseleave', () => { button.style.background = 'transparent'; });
        button.addEventListener('click', (event) => {
            if (event.isTrusted === false) return;
            event.preventDefault();
            event.stopPropagation();
            const text = menuSelection;
            closeMenu();
            if (text) action(text);
        });
        menu.appendChild(button);
    }

    addAction('搜索', (text) => {
        if (text) openExternal(searchUrl(activeEngine(config)[1], text));
    });
    addAction('复制', (text) => {
        if (text) {
            GM_setClipboard(text);
            showMessage('已复制');
        }
    });
    addAction('打开链接', (text) => {
        const url = extractUrl(text);
        if (url) openExternal(url);
        else showMessage('未识别到链接');
    });
    addAction('搜图', (text) => {
        openExternal(text ? `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(text)}` : 'https://www.google.com/imghp');
    });
    addAction('翻译', (text) => {
        openExternal(text
            ? `https://translate.google.com/?sl=auto&tl=zh-CN&text=${encodeURIComponent(text)}&op=translate`
            : 'https://translate.google.com/');
    });
    document.body.appendChild(menu);

    function closeSettings() {
        settingsHost?.remove();
        settingsHost = null;
    }

    function openSettings() {
        closeSettings();
        closeMenu();
        const draft = preferences();
        const hostElement = document.createElement('div');
        hostElement.id = 'text-selection-settings';
        const shadow = hostElement.attachShadow({ mode: 'closed' });
        settingsHost = hostElement;
        document.body.appendChild(hostElement);

        function make(tag, parent, label = '') {
            const node = document.createElement(tag);
            node.textContent = label;
            parent.appendChild(node);
            return node;
        }
        function control(label, parent, handler) {
            const button = make('button', parent, label);
            button.type = 'button';
            button.addEventListener('click', event => { if (event.isTrusted) handler(); });
            return button;
        }
        make('style', shadow, `
            :host { all: initial; color-scheme: light dark; }
            * { box-sizing:border-box; }
            .sheet { --ink:#16243b; --soft:#536582; --rule:#dbe2ee; --paper:white; --tint:#f4f7fc;
              background:var(--paper); color:var(--ink); position:fixed; top:14px; right:14px;
              width:min(394px,calc(100vw - 28px)); z-index:2147483647; padding:20px;
              font:14px/1.5 system-ui,sans-serif; border:1px solid var(--rule); border-radius:18px;
              max-height:calc(100vh - 28px); overflow:auto; box-shadow:0 16px 55px #10224129; }
            @media(prefers-color-scheme:dark) { .sheet { --ink:#edf2ff;--soft:#afc0dd;--rule:#384967;--paper:#162236;--tint:#202f49; } }
            .head,.row,.actions { display:flex; align-items:center; gap:8px; }
            .head { justify-content:space-between; } h2 { margin:0; font-size:18px; }
            label,.field { display:block; margin-top:14px; font-weight:600; }
            input,select,button { font:inherit; font-size:13px; font-weight:450; min-height:35px; color:var(--ink);
              background:var(--paper); border:1px solid var(--rule); border-radius:8px; padding:7px 10px; }
            input,select { min-width:0; width:100%; }
            label input,label select,.row { margin-top:5px; }
            button { cursor:pointer; white-space:nowrap; } button:hover { background:var(--tint); }
            button:disabled { opacity:.42; cursor:default; }
            .primary { color:white; background:#345bce; border-color:transparent; padding-inline:18px; }
            .primary:hover { background:#2749b2; }
            .check { display:flex; gap:9px; align-items:center; font-weight:400; overflow-wrap:anywhere; }
            .check input { width:18px; min-height:18px; flex:none; margin:0; }
            .actions { margin-top:14px; justify-content:flex-end; }
            .field { padding:12px; background:var(--tint); border-radius:11px; }
            .field input { margin-top:8px; } .field button { margin-top:8px; }
            small { display:block; margin-top:6px; color:var(--soft); font-size:12px; }
            [role=status] { color:light-dark(#954610,#ffbf90); font-size:13px; margin-top:8px; }
            :focus-visible { outline:2px solid #6594ff; outline-offset:2px; }
        `);
        const panel = make('section', shadow);
        panel.className = 'sheet';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', '划词菜单设置');
        const head = make('div', panel);
        head.className = 'head';
        make('h2', head, '划词菜单设置');
        control('关闭', head, closeSettings);
        const engine = make('label', panel, '默认搜索引擎');
        const row = make('div', engine);
        row.className = 'row';
        const select = make('select', row);
        select.setAttribute('aria-label', '默认搜索引擎');
        const remove = control('移除', row, () => {
            draft.providers = draft.providers.filter(pair => pair[1] !== select.value);
            refresh(DEFAULT_SEARCH);
        });
        function refresh(current) {
            select.replaceChildren();
            for (const [label, url] of SEARCH_ENGINES.concat(draft.providers)) {
                const item = make('option', select, label);
                item.value = url;
                item.selected = current === url;
            }
            remove.disabled = !draft.providers.some(pair => pair[1] === select.value);
        }
        select.onchange = () => refresh(select.value);
        refresh(activeEngine(draft)[1]);

        const form = make('div', panel, '自定义搜索');
        form.className = 'field';
        function input(placeholder, max) {
            const field = make('input', form);
            field.setAttribute('aria-label', placeholder);
            field.placeholder = placeholder;
            field.maxLength = max;
            field.autocomplete = 'off';
            return field;
        }
        const name = input('名称', 28);
        const template = input('https://example.com/search?q={q}', 2048);
        make('small', form, '用 {q} 标记搜索词。点击搜索后才会打开对应网址。');
        control('添加引擎', form, () => {
            const pair = [name.value.trim(), template.value.trim()];
            if (!validProvider(...pair)) { message.textContent = '请填写名称与 HTTPS 网址，路径或查询中须包含一个 {q}。'; return; }
            if (SEARCH_ENGINES.concat(draft.providers).some(([n, u]) => n === pair[0] || u === pair[1])) {
                message.textContent = '名称或网址已存在。'; return;
            }
            if (draft.providers.length >= 24) { message.textContent = '最多可添加 24 个引擎。'; return; }
            draft.providers.push(pair);
            refresh(pair[1]);
            name.value = template.value = '';
            message.textContent = '已加入列表，点击保存后生效。';
        });
        const position = make('select', make('label', panel, '菜单位置'));
        position.setAttribute('aria-label', '菜单位置');
        for (const [code, label] of [['fixed', '固定在左上角'], ['near', '跟随选区']]) {
            const option = make('option', position, label);
            option.value = code;
            option.selected = code === draft.position;
        }
        const site = make('label', panel);
        site.className = 'check';
        const excluded = make('input', site);
        excluded.type = 'checkbox';
        excluded.checked = draft.excluded.includes(host);
        site.append(document.createTextNode('在此站点停用 · ' + host));
        const message = make('div', panel);
        message.setAttribute('role', 'status');
        const actions = make('div', panel);
        actions.className = 'actions';
        control('恢复默认', actions, () => {
            try {
                GM_deleteValue(OPTIONS_KEY);
                GM_deleteValue(SEARCH_KEY);
                config = preferences();
                closeSettings();
                showMessage('已恢复默认设置');
            } catch { message.textContent = '设置重置失败'; }
        });
        control('保存', actions, () => {
            draft.position = position.value;
            draft.excluded = draft.excluded.filter(entry => entry !== host);
            if (excluded.checked && host) draft.excluded.push(host);
            try {
                GM_setValue(OPTIONS_KEY, JSON.stringify(draft));
                GM_setValue(SEARCH_KEY, select.value);
                config = preferences();
                closeSettings();
                showMessage('设置已保存');
            } catch { message.textContent = '保存失败，请检查脚本管理器权限'; }
        }).className = 'primary';
        select.focus();
    }

    GM_registerMenuCommand('搜索引擎设置', openSettings);
    GM_registerMenuCommand('作者主页', () => openExternal('https://www.lcean.com'));

    function reveal(event) {
        if (settingsHost?.isConnected === false) closeSettings();
        if (settingsHost || menu.contains(event.target)) return;
        const target = event.target;
        if (config.excluded.includes(host) || target?.isContentEditable ||
            target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]')) {
            closeMenu();
            return;
        }
        const selection = window.getSelection();
        if (selection?.anchorNode?.parentElement?.isContentEditable) { closeMenu(); return; }
        menuSelection = selectedText();
        if (!menuSelection) { closeMenu(); return; }
        menu.style.display = 'block';
        let x = 20, y = 55;
        const box = menu.getBoundingClientRect?.() || { width: 120, height: 210 };
        if (config.position === 'near') {
            const rect = selection?.rangeCount ? selection.getRangeAt(0).getBoundingClientRect() : null;
            x = rect?.left ?? event.clientX ?? 20;
            const bottom = rect?.bottom ?? event.clientY ?? 55;
            const top = rect?.top ?? bottom;
            y = bottom + box.height + 16 <= window.innerHeight ? bottom + 8 : top - box.height - 8;
        }
        menu.style.left = Math.max(8, Math.min(x, (window.innerWidth || 800) - box.width - 8)) + 'px';
        menu.style.top = Math.max(8, Math.min(y, (window.innerHeight || 600) - box.height - 8)) + 'px';
    }

    document.addEventListener('mouseup', event => {
        if (event.button == null || event.button === 0) reveal(event);
    });
    document.addEventListener('keyup', event => {
        if (event.shiftKey && /^(Arrow\w+|Home|End)$/.test(event.key)) reveal(event);
    });
    document.addEventListener('mousedown', event => {
        if (!menu.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') { closeMenu(); closeSettings(); }
    });
    window.addEventListener?.('resize', closeMenu);
    window.addEventListener?.('pagehide', closeMenu);
    window.addEventListener?.('scroll', event => {
        if (!event.target?.nodeType || !menu.contains(event.target)) closeMenu();
    }, true);
})();
