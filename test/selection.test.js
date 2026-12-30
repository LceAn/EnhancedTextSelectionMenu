const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function page() {
    const element = () => ({
        style: {}, children: [],
        addEventListener(name, listener) { this[name] = listener; },
        appendChild(item) { this.children.push(item); },
        contains(target) { return target === this || this.children.includes(target); },
    });
    const document = Object.assign(element(), { body: element(), createElement: element });
    let selection = '  example with spaces  ';
    const copied = [];
    const window = { getSelection: () => selection, setTimeout() {} };
    vm.runInNewContext(fs.readFileSync(require.resolve('../ETSMenu_v1.1.1.user.js'), 'utf8'), {
        document, window, GM_registerMenuCommand() {}, GM_setClipboard: text => copied.push(text),
    });
    const menu = document.body.children[0];
    document.mouseup({ target: document.body });
    return { menu, copied, document, clear: () => { selection = ''; } };
}

test('click still copies the selection when the page clears it on focus', () => {
    const { menu, copied, clear } = page();
    assert.equal(menu.style.display, 'block');
    clear();
    menu.children[1].click({ preventDefault() {}, stopPropagation() {} });
    assert.deepEqual(copied, ['example with spaces']);
    assert.equal(menu.style.display, 'none');
});

test('Escape dismisses the menu and the next blank selection stays hidden', () => {
    const { menu, document, clear } = page();
    document.keydown({ key: 'Escape' });
    assert.equal(menu.style.display, 'none');
    clear();
    document.mouseup({ target: document.body });
    assert.equal(menu.style.display, 'none');
});
