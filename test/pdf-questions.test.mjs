import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import parse5 from 'parse5';
import { latexToHtml, renderPdfMath, splitQuestionAnswers } from '../scripts/pdf-questions.mjs';
import { buildHtml, createModuleRenderer, parseMaterialArgs, planBooks } from '../scripts/build-materials.mjs';

const ARTICLE = `导语

## 原创模拟题 1：基期量

题干 $B=\\dfrac{A}{1+r}$

- A. 一
- B. 二

**答案：A。**

**解析：** 因为 $A\\times 2$。

## 原创模拟题 2：申论

材料

**参考答案：** ①要点

## 常见陷阱

\`\`\`text
## 原创模拟题 9：代码里的不算
**答案：B。**
\`\`\`
`;

test('拆出答案：题目册只留题干和选项，答案按题收集，代码块不动', () => {
  const { body, answers } = splitQuestionAnswers(ARTICLE, { hint: '见文末' });
  assert.equal(answers.length, 2);
  assert.equal(answers[0].title, '原创模拟题 1：基期量');
  assert.match(answers[0].text, /^\*\*答案：A。\*\*/u);
  assert.match(answers[0].text, /解析/u);
  assert.match(answers[1].text, /^\*\*参考答案：\*\* ①要点$/u);
  assert.doesNotMatch(body, /答案：A|解析：|①要点/u);
  assert.match(body, /- B\. 二\n\n\*见文末\*/u);
  assert.match(body, /## 常见陷阱/u);
  assert.match(body, /## 原创模拟题 9：代码里的不算\n\*\*答案：B。\*\*/u);
});

test('答案速查整段挪进答案', () => {
  const { body, answers } = splitQuestionAnswers('## 第一部分\n题\n\n## 答案速查\n\n| 1 | A |\n\n## 结尾\n');
  assert.equal(answers.length, 1);
  assert.equal(answers[0].title, '答案速查');
  assert.doesNotMatch(body, /\| 1 \| A \|/u);
  assert.match(body, /## 结尾/u);
});

test('公式转静态文本', () => {
  assert.equal(latexToHtml('B=\\dfrac{A}{1+r}'), 'B=A/(1+r)');
  assert.equal(latexToHtml('\\dfrac{\\text{部分}}{\\text{整体}}'), '部分/整体');
  assert.equal(latexToHtml('A\\to B'), 'A → B');
  assert.equal(latexToHtml('\\lnot A'), '¬A');
  // 函数名下标紧贴；求和号和前面的分数隔开
  assert.equal(latexToHtml('\\log_2 n'), 'log<sub>2</sub> n');
  assert.equal(latexToHtml('O(n\\log n)'), 'O(n log n)');
  assert.equal(latexToHtml('\\frac{1}{n}\\sum_{i=1}^{n} x_i'), '1/n Σ<sub>i=1</sub><sup>n</sup> x<sub>i</sub>');
  assert.equal(latexToHtml('a+\\sum x'), 'a+Σx');
  assert.equal(latexToHtml('(1+r)^{n}'), '(1+r)<sup>n</sup>');
  assert.equal(latexToHtml('a<b'), 'a&lt;b');
  assert.throws(() => latexToHtml('\\unknowncmd'), /未支持的命令/u);
  const md = renderPdfMath('价格 $A\\times B$，代码 `$x$` 不动\n\n$$\nO(n\\log n)\n$$\n');
  assert.match(md, /<span class="pdf-math">A × B<\/span>/u);
  assert.match(md, /`\$x\$`/u);
  assert.match(md, /<p class="pdf-math-block">O\(n log n\)<\/p>/u);
});

test('参数：默认 knowledge 保持原产物路径', () => {
  const k = parseMaterialArgs([]);
  assert.equal(k.module, 'knowledge');
  assert.equal(k.answers, 'inline');
  assert.equal(k.ossPrefix, 'materials/knowledge/');
  assert.match(k.dist, /dist\/materials$/u);
  const c = parseMaterialArgs(['--module', 'civil']);
  assert.equal(c.answers, 'appendix');
  assert.equal(c.ossPrefix, 'materials/civil/');
  assert.match(c.dist, /dist\/materials\/civil$/u);
  assert.equal(parseMaterialArgs(['--module', 'soe', '--answers', 'separate']).answers, 'separate');
  assert.throws(() => parseMaterialArgs(['--module', 'interview']), /不支持/u);
  assert.throws(() => parseMaterialArgs(['--module']), /缺参数值/u);
});

const TREE = [{ key: 'grp', label: '分组', children: [
  { key: 'a1', label: '文章一', isLeaf: true, filePath: 'x' },
  { key: 'a2', label: '文章二', isLeaf: true, filePath: 'x' },
] }];
const read = (leaf) => (leaf.key === 'a1' ? ARTICLE : '没有题目的文章');
const render = () => (_leaf, text) => `<p>${text.replace(/[<>&]/gu, '')}</p>`;

test('appendix：答案集中在本册末尾，目录指向答案节', () => {
  const [g] = planBooks('civil', TREE, { read, render, answers: 'appendix' });
  assert.equal(g.key, 'civil');
  assert.equal(g.books.length, 1);
  const { html, count } = g.books[0].built;
  assert.equal(count, 2);
  assert.match(html, /href="#pdf-answers"/u);
  assert.match(html, /id="pdf-answers"/u);
  assert.ok(html.indexOf('答案：A') > html.indexOf('id="pdf-answers"'));
  assert.match(html, /答案与解析见本册末尾/u);
});

test('separate：另出一册答案与解析', () => {
  const [g] = planBooks('soe', TREE, { read, render, answers: 'separate' });
  assert.deepEqual(g.books.map((b) => [b.key, b.kind]), [['grp', undefined], ['grp-answers', 'answers']]);
  assert.doesNotMatch(g.books[0].built.html, /答案：A/u);
  assert.match(g.books[0].built.html, /答案与解析见《分组 · 答案与解析》/u);
  assert.equal(g.books[1].built.count, 1);
  assert.match(g.books[1].built.html, /答案：A/u);
});

test('inline：与原来一致，不拆答案', () => {
  const built = buildHtml(TREE[0], '父级', read, (_l, t) => `<p>${t.replace(/[<>&]/gu, '')}</p>`);
  assert.match(built.html, /答案：A/u);
  assert.equal(built.answersBook, undefined);
});

test('高频考点题 headings are read the same way as the old 原创模拟题 ones', () => {
  const md = '## 高频考点题 A1：新标题\n\n题干\n\n- A. 甲\n- B. 乙\n\n**答案：A。** 因为甲。\n';
  const { answers } = splitQuestionAnswers(md);
  assert.equal(answers[0].title, '高频考点题 A1：新标题');
});

const soe = JSON.parse(readFileSync(new URL('../soe/_tree.json', import.meta.url), 'utf8'));
const englishGroup = soe.find(group => group.key === 'soe-group-english');
const english = englishGroup.children.find(leaf => leaf.key === 'soe-english');
const publicEnglish = readFileSync(new URL('../soe/general/soe-english.md', import.meta.url), 'utf8');
const renderSoe = createModuleRenderer('soe', { sourceCommit: 'a'.repeat(40), bookKeys: new Set([english.key]) });

function buildEnglish(source, answers = 'separate', leaf = english) {
  return buildHtml({ label: '英语', children: [leaf] }, '央国企备考', () => source, renderSoe, { answers });
}

function elements(node, tag) {
  return node.tagName === tag ? [node] : (node.childNodes ?? []).flatMap(child => elements(child, tag));
}

test('soe-english 公开原文分册：题册无直接答案，五题按原序保留全部题文、选项、解析和链接', () => {
  const { html, answersBook } = buildEnglish(publicEnglish);
  const [question] = elements(parse5.parse(html), 'article');
  const [answer] = elements(parse5.parse(answersBook.html), 'article');
  const keys = node => elements(node, 'strong').map(parse5.serialize).filter(s => s.startsWith('答案：'));
  assert.deepEqual(keys(question), []);
  assert.deepEqual(keys(answer), ['答案：C。', '答案：B。', '答案：B。', '答案：C。', '答案：B。']);
  const officialNotice = '公告原文';
  assert.ok(publicEnglish.includes('建设银行 2027 年度统一笔试公告写明，「综合能力测试二」含英语'));
  const officialHref = 'https://job.ccb.com/cn/job/announcement.html?annoId=20261020092404778535';
  assert.ok(publicEnglish.includes(`[${officialNotice}](${officialHref})`));
  const link = elements(question, 'a').find(a => parse5.serialize(a) === officialNotice);
  assert.ok(link, 'reviewed official notice link is retained in the questions booklet');
  assert.equal(link.attrs.find(a => a.name === 'href').value, officialHref);

  // 以原文独立核对两侧的完整 HTML，防止只移走答案行、吞掉下一题或把短文复制到答册。
  const blocks = /^\*\*答案：[A-D]。\*\*\n\n\*\*解析：\*\* .+$/gmu;
  const titles = ['时态', '非谓语', '词义辨析', '阅读理解（短文自编）', '阅读理解（短文自编）'];
  const heading = `<h3>${english.label}</h3>`;
  assert.equal(parse5.serialize(question), heading + renderSoe(english,
    publicEnglish.replace(blocks, '*答案与解析见《英语 · 答案与解析》。*')));
  assert.equal(parse5.serialize(answer), heading + publicEnglish.match(blocks).map((block, i) =>
    `<h4>高频考点题 ${i + 1}：${titles[i]}</h4>` + renderSoe(english, block)).join(''));
});

test('planBooks 的 soe 附录与分册使用相同的原文题答边界，各自保留原提示', () => {
  const [group] = planBooks('soe', [{ ...englishGroup, children: [english] }], {
    read: () => publicEnglish, render: () => renderSoe, answers: 'appendix',
  });
  const appendix = parse5.parse(group.books[0].built.html);
  const { html, answersBook } = buildEnglish(publicEnglish);
  const front = parse5.serialize(elements(parse5.parse(html), 'article')[0]);
  assert.equal(parse5.serialize(elements(appendix, 'article')[0]),
    front.replaceAll('答案与解析见《英语 · 答案与解析》。', '答案与解析见本册末尾。'));
  assert.equal(parse5.serialize(elements(appendix, 'section')[0]),
    parse5.serialize(elements(parse5.parse(answersBook.html), 'article')[0]));
});

const READING_HEADING = '### 高频考点题 4—5：阅读理解（短文自编）';
const READING = `${READING_HEADING}

> Shared text & details.

**4. First prompt?**

- A. 4A
- B. 4B
- C. 4C
- D. 4D

**答案：C。**

**解析：** First reason.

**5. Second prompt?**

- A. 5A
- B. 5B
- C. 5C
- D. 5D

**答案：B。**

**解析：** Second [reason](./soe-english.md).`;

for (const [source, count] of [[publicEnglish, 5], [READING.replace('**解析：** Second', '\n**解析：** Second'), 2]]) {
  test(`soe-english 将附录的 ${count} 个答案放回提示处可逐字还原 Markdown`, () => {
    const parts = [];
    buildHtml({ label: '英语', children: [english] }, '央国企备考', () => source, (leaf, text) => {
      parts.push(text);
      return renderSoe(leaf, text);
    }, { answers: 'appendix' });
    const [body, ...answers] = parts;
    assert.equal(answers.length, count);
    assert.equal(body.replaceAll('*答案与解析见本册末尾。*', () => answers.shift()), source);
  });
}

for (const mode of ['separate', 'appendix']) {
  test(`soe-english 合成题组 ${mode}：围栏内标记不分题，普通编号、后续章节和链接都保留`, () => {
    const example = `~~~md\n\`\`\`\n${READING_HEADING}\n**5. Example**\n**答案：A。**\n\`\`\`\n~~~`;
    const source = `## 导读\n\n**4. 普通编号**\n\n${READING.replace('**答案：C。**', example + '\n\n$&')}\n\n### 小结\n\n保留尾段。`;
    const { html, answersBook } = buildEnglish(source, mode);
    const [question] = elements(parse5.parse(html), 'article');
    const hint = mode === 'separate' ? '答案与解析见《英语 · 答案与解析》。' : '答案与解析见本册末尾。';
    assert.deepEqual(elements(question, 'em').map(parse5.serialize), [hint, hint]);
    assert.deepEqual(elements(question, 'strong').map(parse5.serialize), ['4. 普通编号', '4. First prompt?', '5. Second prompt?']);
    assert.deepEqual(elements(question, 'li').map(parse5.serialize), ['A. 4A', 'B. 4B', 'C. 4C', 'D. 4D', 'A. 5A', 'B. 5B', 'C. 5C', 'D. 5D']);
    assert.deepEqual(elements(question, 'blockquote').map(parse5.serialize), ['\n<p>Shared text &amp; details.</p>\n']);
    assert.match(parse5.serialize(question), /<pre><code[^>]*>[^<]*\*\*答案：A。\*\*[^<]*<\/code><\/pre>/u);
    assert.match(parse5.serialize(question), /<h3>小结<\/h3>\n<p>保留尾段。<\/p>/u);
    const [answer] = mode === 'separate' ? elements(parse5.parse(answersBook.html), 'article') : elements(parse5.parse(html), 'section');
    assert.deepEqual(elements(answer, 'p').map(parse5.serialize), [
      '<strong>答案：C。</strong>', '<strong>解析：</strong> First reason.',
      '<strong>答案：B。</strong>', '<strong>解析：</strong> Second <a href="#pdf-soe-english">reason</a>.',
    ]);
  });
}

test('同一题组在默认分题、其他目录或 key、inline 下保持原文', () => {
  assert.deepEqual(splitQuestionAnswers(READING), { body: READING, answers: [] });
  for (const leaf of [{ ...english, key: 'soe-english-reading-writing' }, { ...english, filePath: 'practice' }]) {
    assert.deepEqual(buildEnglish(READING, 'separate', leaf), buildEnglish(READING, 'inline', leaf));
  }
  const inline = buildEnglish(READING, 'inline');
  assert.equal(inline.answersBook, undefined);
  assert.ok(inline.html.includes(renderSoe(english, READING)));
});

test('其他模块即使目录和 key 同名也不启用 soe-english 规则', () => {
  const node = { key: 'other', label: '其他', children: [english] };
  const read = () => '普通文章，没有阅读题组。';
  const [civil] = planBooks('civil', [node], { read, render: () => renderSoe, answers: 'separate' });
  const [knowledge] = planBooks('knowledge', [{ ...node, children: [node] }], { read, render: renderSoe, answers: 'appendix' });
  for (const group of [civil, knowledge]) assert.ok(group.books[0].built.html.includes(read()));
});

test('同册模考的章节、答案速查和复习链接仍归各自的文章', () => {
  const mock = { key: 'mock', filePath: 'practice', isLeaf: true, label: '自测卷' };
  const book = { label: '合册', children: [english, { label: '模考', children: [mock] }] };
  const table = '| 题号 | 答案 |\n| --- | --- |\n| C01 | D |';
  const source = `## 答案速查\n\n${table}\n\n## 参考资料\n\n[复习](../general/soe-english.md)`;
  const { html, answersBook } = buildHtml(book, '央国企备考', leaf => leaf === mock ? source : READING,
    renderSoe, { answers: 'separate' });
  assert.match(html, /<h2 class="section">模考<\/h2><article id="pdf-mock">/u);
  const [, question] = elements(parse5.parse(html), 'article');
  assert.equal(parse5.serialize(question), '<h3>自测卷</h3><h2>参考资料</h2>\n<p><a href="#pdf-soe-english">复习</a></p>\n');
  assert.equal(answersBook.count, 2, '阅读与模考应各占一个答案章节');
  const [, answer] = elements(parse5.parse(answersBook.html), 'article');
  assert.equal(parse5.serialize(answer), '<h3>自测卷</h3><h4>答案速查</h4>' + renderSoe(mock, table));
});

for (const [reason, source] of [
  ['整组移除', '## 导读\n\n原文。'],
  ['只剩围栏示例', `~~~md\n${READING}\n~~~`],
  ['题组重复', `${READING}\n\n${READING}`],
  ['速查节内藏有重复题组', `${READING}\n\n## 答案速查\n\n${READING}`],
  ['题组被速查节覆盖', `## 答案速查\n\n${READING}`],
  ['其他标题', READING.replace('短文自编', '其他')],
  ['短文缺失', READING.replace('> Shared text & details.', '')],
  ['短文重复', READING.replace('> Shared text & details.', '$&\n\n$&')],
  ['题号重复', READING.replace('**5.', '**4.')],
  ['题干为空', READING.replace('First prompt?', '')],
  ['选项缺失', READING.replace('- C. 4C', '')],
  ['选项重复', READING.replace('- D. 5D', '- C. 5C')],
  ['选项夹带答案', READING.replace('4C', '4C **答案：C。**')],
  ['前面的单题缺答案', `### 高频考点题 1：时态\n\n单题\n\n**解析：** 不能外泄。\n\n${READING}`],
  ['第 4 题缺答案', READING.replace('**答案：C。**', '')],
  ['第 5 题缺答案', READING.replace('**答案：B。**', '')],
  ['答案重复', READING.replace('**答案：B。**', '$&\n\n$&')],
  ['答键错位', READING.replace('答案：C', '答案：B')],
  ['解析为空', READING.replace('First reason.', '')],
  ['两题之间混入正文', READING.replace('**5.', '不能吞掉这段。\n\n**5.')],
  ['末题后有未定归属的正文', `${READING}\n\n也不能吞掉尾段。`],
  ['下一节残留直接答案', `${READING}\n\n## 小结\n\n**答案：B。**`],
]) {
  test(`soe-english ${reason}时停止分册和附录生成`, () => {
    for (const mode of ['separate', 'appendix']) {
      assert.throws(() => buildEnglish(source, mode), /soe-english/u);
    }
  });
}

const cLeaf = soe.find(group => group.children?.some(l => l.key === 'soe-c-language-mcq')).children.find(l => l.key === 'soe-c-language-mcq');
const cArticle = readFileSync(new URL('../soe/bank-tech/soe-c-language-mcq.md', import.meta.url), 'utf8');
const cRender = createModuleRenderer('soe', { sourceCommit: 'a'.repeat(40), bookKeys: new Set([cLeaf.key]) });
const cImg = 'https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/soe-c-language-mcq-array-pointers-v1.png';
const cInit = 'int a[4] = {2, 4, 6, 8}; int *p = a + 1;';
const cHeading = '高频考点题 1：先求元素，再求距离';
function buildC(source = cArticle, answers = 'separate', module = 'soe', leaf = cLeaf) {
  return buildHtml({ label: '技术', children: [leaf] }, '央国企备考', () => source, cRender, { answers, module });
}
function cImageCount(root) {
  return elements(root, 'img').filter(n => n.attrs.some(a => a.name === 'src' && a.value === cImg)).length;
}
const cKeys = node => elements(node, 'strong').map(parse5.serialize).filter(s => s.startsWith('答案：')).map(s => s[3]);

test('C 语言原稿：题册留下真实初始化且不泄露图中两个答案，图和原题键移至答册', () => {
  const { html, answersBook } = buildC();
  const [questions] = elements(parse5.parse(html), 'article');
  const [answers] = elements(parse5.parse(answersBook.html), 'article');
  assert.equal(cImageCount(questions), 0);
  assert.deepEqual(cKeys(questions), []);
  assert.equal(elements(questions, 'code').filter(n => parse5.serialize(n) === cInit).length, 1);
  assert.match(parse5.serialize(questions), /原图见答案与解析/u);
  assert.equal(cImageCount(answers), 1);
  assert.deepEqual(cKeys(answers), ['B','B','C','B','C','C','B','C']);
  assert.equal(elements(questions, 'h3').filter(n => parse5.serialize(n) === cHeading).length, 1);
  const answerHtml = parse5.serialize(answers);
  assert.match(answerHtml, /图：数组对象与指针对象分开表示。/u);
  assert.match(answerHtml, /下面把数组对象和指针对象分开画，尾后位置只用来确定范围，不是第五个可访问元素。/u);
  assert.equal(elements(answers, 'code').filter(n => parse5.serialize(n) === cInit).length, 1);
  assert.ok(answerHtml.indexOf(cImg) > answerHtml.indexOf(cHeading));
});
test('C 语言附录仍在答区显示同一原图，inline 保持完整教学原稿', () => {
  const a = parse5.parse(buildC(cArticle, 'appendix').html);
  assert.equal(cImageCount(elements(a, 'article')[0]), 0);
  assert.equal(cImageCount(elements(a, 'section').find(n => n.attrs.some(x => x.name === 'class' && x.value === 'pdf-answers'))), 1);
  assert.deepEqual(cKeys(elements(a, 'section').find(n => n.attrs.some(x => x.name === 'class' && x.value === 'pdf-answers'))), ['B','B','C','B','C','C','B','C']);
  const inline = buildC(cArticle, 'inline');
  assert.equal(cImageCount(parse5.parse(inline.html)), 1);
  assert.equal(inline.answersBook, undefined);
  assert.match(inline.html, /下面把数组对象和指针对象分开画/u);
});
test('C 语言已审图规则不跨模块、不跨叶子或路径', () => {
  for (const [module, leaf] of [['civil', cLeaf], ['soe', {...cLeaf, key: 'other-c-language'}], ['soe', {...cLeaf, filePath: 'general'}]]) {
    const built = buildC(cArticle, 'separate', module, leaf);
    assert.equal(cImageCount(parse5.parse(built.html)), 1);
    assert.equal(cImageCount(parse5.parse(built.answersBook.html)), 0);
  }
});
test('C 语言图已审指纹漂移时必须明确停止，不静默丢图或继续泄漏', () => {
  for (const source of [
    cArticle.replace('下面把数组对象', '先把数组对象'),
    cArticle.replace(cImg, cImg.replace('v1.png', 'v2.png')),
    cArticle.replace(cImg, cImg + '?new=1'),
    cArticle.replace(/^!\[.*?\]\(.+?\)\n/mu, ''),
    cArticle + '\n![重复](' + cImg + ')\n',
  ]) {
    for (const mode of ['separate','appendix']) assert.throws(() => buildC(source, mode), /soe-c-language-mcq.*复核/u);
  }
});
