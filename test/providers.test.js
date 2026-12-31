const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');

function setup(prefs = {}) {
    function element() {
        return { children: [], style: {},
            appendChild(child) { this.children.push(child); },
            addEventListener(name, callback) { this[name] = callback; },
            contains(node) { return this === node || this.children.includes(node); },
            getBoundingClientRect: () => ({ width: 128, height: 180 }),
        };
    }
    const document = Object.assign(element(), { body: element(), createElement: element });
    let selected = '中文 # &?';
    const calls = [];
    const window = {
        innerWidth: 360, innerHeight: 500, location: { hostname: 'test.example' },
        getSelection: () => selected, setTimeout() {}, addEventListener() {},
        open(...args) { calls.push(args); },
    };
    const sandbox = { window, document, URL, GM_registerMenuCommand() {},
        GM_getValue: (key, fallback) => prefs[key] ?? fallback };
    const source = fs.readFileSync(require.resolve('../ETSMenu_v1.1.1.user.js'), 'utf8');
    vm.runInNewContext(source.replace(/\}\)\(\);\s*$/, 'window.test = { validProvider, searchUrl }; })();'), sandbox);
    const menu = document.body.children[0];
    function select(target = document.body) {
        document.mouseup({ target, clientX: 355, clientY: 487, button: 0 });
    }
    return { window, document, menu, select, calls, change: text => { selected = text; } };
}

test('custom HTTPS templates cannot change destination or contain credentials', () => {
    const { validProvider, searchUrl } = setup().window.test;
    for (const url of ['javascript:{q}', 'http://example.org/?q={q}', 'https://{q}.example.org/',
        'https://user@example.org/?q={q}', 'https://example.org/?q={q}{q}', 'https://example.org/']) {
        assert.equal(validProvider('Example', url), false, url);
    }
    const template = 'https://example.org/search?query={q}&scope=docs';
    assert.ok(validProvider('Example', template));
    assert.equal(searchUrl(template, 'a+b&中'), 'https://example.org/search?query=a%2Bb%26%E4%B8%AD&scope=docs');
});

test('selection stays within a small viewport and opening requires an explicit click', () => {
    const url = 'https://example.org/find/{q}';
    const app = setup({ SearchAddress: url, ETSMenuPreferences: JSON.stringify({
        providers: [['内部文档', url]], position: 'near',
    }) });
    app.select();
    assert.equal(app.menu.style.display, 'block');
    assert.ok(parseFloat(app.menu.style.left) <= 224);
    assert.ok(parseFloat(app.menu.style.top) <= 312);
    assert.equal(app.calls.length, 0);
    app.menu.children[0].click({ preventDefault() {}, stopPropagation() {} });
    assert.equal(app.calls[0][0], 'https://example.org/find/' + encodeURIComponent('中文 # &?'));
    assert.equal(app.calls[0][2], 'noopener,noreferrer');
});

test('editable elements and excluded sites do not trigger the menu', () => {
    const app = setup();
    app.select({ isContentEditable: true });
    assert.equal(app.menu.style.display, 'none');
    app.select({ closest: () => ({}) });
    assert.equal(app.menu.style.display, 'none');
    const blocked = setup({ ETSMenuPreferences: JSON.stringify({ excluded: ['test.example'] }) });
    blocked.select();
    assert.equal(blocked.menu.style.display, 'none');
});

test('bad preferences fall back to a built-in destination and keep fixed mode', () => {
    const app = setup({ SearchAddress: 'javascript:bad', ETSMenuPreferences: '{' });
    app.select();
    assert.equal(app.menu.style.left, '20px');
    app.menu.children[0].click({ preventDefault() {}, stopPropagation() {} });
    assert.match(app.calls[0][0], /^https:\/\/www\.baidu\.com\//);
});
