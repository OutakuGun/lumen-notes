'use strict';
/* 纯逻辑测试：npm test。从 web/index.html 里取出 pure:start 到 pure:end 之间的函数来测。 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'web', 'index.html'), 'utf8');
const code = html.slice(html.indexOf('/* pure:start */'), html.indexOf('/* pure:end */'));
assert.ok(code.length > 500, '没有找到 pure:start / pure:end 标记');
const same = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b); /* 沙箱里的数组原型不同，先转成普通数据再比 */
const F = vm.runInNewContext(code + ';({esc,tagsOf,plain,tasks,words,rel,hl,md,dk,toText})', {});

test('标签：识别正文里的 #标签，不把 Markdown 标题和代码块当标签', () => {
  same(F.tagsOf('# 标题\n今天 #工作 和 #idea_1\n```\n#不算\n```\n#会议/周会'), ['工作', 'idea_1', '会议/周会']);
  same(F.tagsOf('颜色 a#b 不是标签'), []);
  same(F.tagsOf('行内代码 `#不算` 不是标签'), []);
});

test('待办统计', () => {
  same(F.tasks('- [x] a\n- [ ] b\n  * [X] c\n普通 [ ] 文字'), [2, 3]);
  same(F.tasks('没有待办'), [0, 0]);
});

test('字数：中文按字、英文按词', () => {
  assert.equal(F.words('你好 world 123'), 4);
  assert.equal(F.words(''), 0);
});

test('摘要去掉 Markdown 符号', () => {
  assert.equal(F.plain('## 标题\n- [ ] 买**牛奶**\n[链接](https://a.b) #标签'), '标题 买牛奶 链接');
});

test('Markdown：待办项的行号对应原文，勾选时能改对行', () => {
  const src = '前言\n\n- [ ] 第一\n- [x] 第二';
  const out = F.md(src);
  assert.match(out, /data-ln="2"[^>]*><input type="checkbox" data-ln="2"/);
  assert.match(out, /class="task done" data-ln="3"/);
  assert.equal(src.split('\n')[3], '- [x] 第二');
});

test('Markdown：各种块都能渲染', () => {
  const out = F.md('# 一\n## 二\n> 引用\n1. 甲\n2. 乙\n---\n```\n<b>\n```\n**粗** *斜* ~~删~~ ==亮== `码`');
  for (const s of ['<h2>一</h2>', '<h3>二</h3>', '<blockquote>引用</blockquote>', '<ol><li>甲</li><li>乙</li></ol>', '<hr>', '<pre><code>&lt;b&gt;</code></pre>', '<strong>粗</strong>', '<em>斜</em>', '<del>删</del>', '<mark>亮</mark>', '<code>码</code>']) assert.ok(out.includes(s), s);
});

test('Markdown：不会注入 HTML 或脚本链接', () => {
  const out = F.md('<img src=x onerror=alert(1)>\n[点我](javascript:alert(1))\n[x](https://a.com/"onmouseover="alert(1))');
  assert.ok(!out.includes('<img'));
  assert.ok(!out.includes('href="javascript'));
  assert.ok(!/<a [^>]*"\s*on\w+=/.test(out), '链接属性被截断');
  assert.ok(out.includes('&quot;onmouseover'), '引号应被转义');
});

test('Markdown：不规则输入不会卡死', () => {
  for (const s of ['#### 四级', '#', '- ', '-', '1.', '>', '```', '***', '  ', '#\t标题', '- [ ]']) assert.equal(typeof F.md(s), 'string', s);
});

test('搜索高亮先转义再标记', () => {
  assert.equal(F.hl('<a>', 'a'), '&lt;<mark>a</mark>&gt;');
  assert.equal(F.hl('Hello', 'hel'), '<mark>Hel</mark>lo');
});

test('时间显示', () => {
  assert.equal(F.rel(Date.now()), '刚刚');
  assert.equal(F.rel(Date.now() - 5 * 60e3), '5 分钟前');
  assert.match(F.dk(new Date(2026, 0, 5).getTime()), /^2026-01-05$/);
});

test('复制全文：去掉 Markdown 符号，保留可读的结构', () => {
  assert.equal(F.toText('购物', '## 清单\n- [x] **牛奶**\n- [ ] 鸡蛋\n- 面包\n> 记得 ==早点== 去\n[店](https://a.com) `代码`'),
    '购物\n\n清单\n☑ 牛奶\n☐ 鸡蛋\n• 面包\n记得 早点 去\n店 (https://a.com) 代码');
  assert.equal(F.toText('', ''), '无标题笔记');
});
