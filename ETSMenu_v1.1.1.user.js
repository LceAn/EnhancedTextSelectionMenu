// ==UserScript==
// @name         选中文本增强菜单
// @namespace    https://greasyfork.org/zh-CN/users/858044
// @version      1.2.0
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

    function openExternal(url) {
        window.open(url, '_blank', 'noopener,noreferrer');
    }

    let menuSelection = '';

    function closeMenu() {
        menuSelection = '';
        menu.style.display = 'none';
    }

    function selectedText() {
        return window.getSelection().toString().trim();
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
    Object.assign(menu.style, {
        position: 'fixed',
        top: '55px',
        left: '20px',
        display: 'none',
        padding: '6px',
        background: '#fff',
        border: '1px solid #d0d5dd',
        borderRadius: '4px',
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
            padding: '6px 10px',
            border: '0',
            background: 'transparent',
            color: '#202124',
            textAlign: 'left',
            cursor: 'pointer',
        });
        button.addEventListener('mouseenter', () => { button.style.background = '#f2f4f7'; });
        button.addEventListener('mouseleave', () => { button.style.background = 'transparent'; });
        button.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            const text = menuSelection;
            closeMenu();
            if (text) action(text);
        });
        menu.appendChild(button);
    }

    addAction('搜索', (text) => {
        if (text) openExternal(`${GM_getValue(SEARCH_KEY, DEFAULT_SEARCH)}${encodeURIComponent(text)}`);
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

    function openSettings() {
        document.getElementById('text-selection-settings')?.remove();
        const panel = document.createElement('div');
        panel.id = 'text-selection-settings';
        Object.assign(panel.style, {
            position: 'fixed',
            top: '50px',
            right: '50px',
            padding: '16px',
            background: '#fff',
            border: '1px solid #d0d5dd',
            borderRadius: '4px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
            zIndex: '2147483647',
            color: '#202124',
        });
        const title = document.createElement('strong');
        title.textContent = '搜索引擎';
        panel.appendChild(title);
        const select = document.createElement('select');
        select.style.display = 'block';
        select.style.margin = '10px 0';
        const current = GM_getValue(SEARCH_KEY, DEFAULT_SEARCH);
        for (const [label, value] of SEARCH_ENGINES) {
            const option = new Option(label, value, false, value === current);
            select.add(option);
        }
        panel.appendChild(select);
        for (const [label, handler] of [
            ['保存', () => { GM_setValue(SEARCH_KEY, select.value); panel.remove(); showMessage('已保存'); }],
            ['重置', () => { GM_deleteValue(SEARCH_KEY); panel.remove(); showMessage('已重置'); }],
            ['关闭', () => panel.remove()],
        ]) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.style.marginRight = '8px';
            button.addEventListener('click', handler);
            panel.appendChild(button);
        }
        document.body.appendChild(panel);
    }

    GM_registerMenuCommand('搜索引擎设置', openSettings);
    GM_registerMenuCommand('作者主页', () => openExternal('https://www.lcean.com'));

    document.addEventListener('mouseup', (event) => {
        if (menu.contains(event.target)) return;
        menuSelection = selectedText();
        menu.style.display = menuSelection ? 'block' : 'none';
    });
    document.addEventListener('mousedown', (event) => {
        if (!menu.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
    });
})();
