export const meta = {
  name: 'rag-code-retrieval-symbol-graph-v2',
  article: 'knowledge/llm/rag/rag-code-retrieval.md',
  alt: '代码检索从一个不可变的仓库快照开始：绑定仓库、commit SHA、子模块版本和构建配置，分支名会移动，不能当证据版本。生成文件、vendor、构建产物、二进制和秘密文件在解析前按服务端策略排除。解析器用 Tree-sitter 构建语法树，按函数、类、接口、导入的边界切出符号 chunk、文件摘要、结构窗口和文档 chunk。同一快照生成三种索引：符号图记录定义、引用、调用和导入关系，文本索引支持精确的标识符和字符串匹配，向量索引支持语义相似。查询先过 ACL，再由查询路由选择路径：找定义、找引用、查调用链，或做语义搜索。返回的代码证据带文件路径、起止行号和 commit，三种索引都来自同一个 commit',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 140, w: 170, h: 100, title: '仓库快照', sub: 'repo + commit SHA\n不用分支名', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[125, 240], [125, 266]], tone: 'bad', dashed: true }));
  s.push(k.box({ x: 40, y: 266, w: 170, h: 96, title: '解析前排除', sub: '生成文件 · vendor\n二进制 · 秘密文件', titleSize: 'label', tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[210, 190], [236, 190]] }));
  s.push(k.box({ x: 236, y: 140, w: 170, h: 100, title: '语法树切块', sub: 'Tree-sitter\n按函数 / 类 / 导入', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[406, 190], [426, 190]] }));
  s.push(`<path d="M 426 166 V 330" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  const idx = [['符号图', '定义 · 引用 · 调用 · 导入', 'accent', 132], ['文本索引', '标识符、字符串精确匹配', 'info', 214], ['向量索引', '语义相似', 'info', 296]];
  idx.forEach(([t, sub, tone, y]) => {
    s.push(k.arrow({ points: [[426, y + 34], [446, y + 34]] }));
    s.push(k.box({ x: 446, y, w: 220, h: 68, title: t, sub, titleSize: 'label', tone }));
  });
  s.push(k.text({ x: 446, y: 390, text: '三种索引都来自同一个 commit', size: 'note', tone: 'accent' }));

  s.push(k.box({ x: 700, y: 120, w: 220, h: 52, title: '代码查询 → ACL', titleSize: 'body', tone: 'warn' }));
  s.push(k.arrow({ points: [[810, 172], [810, 192]] }));
  s.push(k.box({ x: 700, y: 192, w: 220, h: 104, title: '查询路由', sub: '找定义 · 找引用\n查调用链 · 语义搜索', titleSize: 'body', tone: 'accent' }));
  s.push(k.arrow({ points: [[666, 244], [700, 244]] }));
  s.push(k.arrow({ points: [[810, 296], [810, 320]] }));
  s.push(k.box({ x: 700, y: 320, w: 220, h: 76, title: '代码证据', sub: '文件 · 起止行 · commit', titleSize: 'body', tone: 'ok', strong: true }));

  return k.figure({
    h: 520,
    title: '代码检索：同一快照，三种索引，按问题选路',
    subtitle: '开发者问的是定义、引用、调用链和配置来源，不是“哪 500 个 token 最像”',
    body: s.join('') + k.note({ x: 40, y: 424, w: 880, h: 60, lead: '展示“当前代码”前：', text: '先比较索引 commit 和默认分支 head 差多远，旧索引要标出来。' }),
  });
};
