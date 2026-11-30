export const meta = {
  name: 'rag-parent-child-small-big-v3',
  article: 'knowledge/llm/rag/rag-parent-child.md',
  alt: '父子分块的 Small-to-Big 检索。离线时文档切成父块和子块，只有子块进向量索引，父块放在文档存储里，靠 parentId 关联。查询时先用子块检索 topK 20 并带 ACL 过滤，再重排，然后按父块聚合分数（取子块最高分），按 token 预算分配名额，取回父块原文，在预算内去重后交给模型。顺序是小块负责找准、大块负责给全，不能反过来。相邻窗口扩展是另一种局部补上下文的办法',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 112, w: 300, h: 300, title: '离线：一份文档切两层' }));
  s.push(k.box({ x: 60, y: 160, w: 260, h: 64, title: '父块 → 文档存储', sub: '不进向量索引', titleSize: 'label', tone: 'muted' }));
  [0, 1, 2].forEach((i) => s.push(k.box({ x: 60 + i * 88, y: 280, w: 80, h: 52, title: `子块 ${i + 1}`, titleSize: 'label', tone: 'accent' })));
  s.push(k.arrow({ points: [[190, 280], [190, 224]], tone: 'muted', dashed: true }));
  s.push(k.text({ x: 200, y: 256, text: 'parentId', size: 'label', anchor: 'start', tone: 'faint' }));
  s.push(k.text({ x: 190, y: 372, text: '只有子块进向量索引', size: 'label', anchor: 'middle', tone: 'accent' }));

  const q = [['① 子块检索', 'topK 20 + ACL'], ['② 重排', '子块级'], ['③ 聚合父块', '取子块最高分'], ['④ 按预算分配', 'token 名额'], ['⑤ 取父块去重', '交给模型']];
  q.forEach(([t, sub], i) => {
    const y = 112 + i * 62;
    s.push(k.box({ x: 400, y, w: 300, h: 50, title: `${t} · ${sub}`, titleSize: 'label', tone: i === 4 ? 'ok' : 'info', strong: i === 4, align: 'left' }));
    if (i < 4) s.push(k.arrow({ points: [[550, y + 50], [550, y + 62]] }));
  });
  s.push(k.box({ x: 740, y: 112, w: 180, h: 112, title: '小块找准', sub: '向量更贴近问题', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: 740, y: 300, w: 180, h: 112, title: '大块给全', sub: '前后文一起给', titleSize: 'body', tone: 'ok' }));
  s.push(k.arrow({ points: [[830, 224], [830, 300]] }));
  s.push(k.text({ x: 820, y: 266, text: '顺序不能反', size: 'label', anchor: 'end', tone: 'warn' }));

  return k.figure({
    h: 540,
    title: '父子分块：用小块检索，用大块回答',
    subtitle: 'Small-to-Big：子块负责命中，父块负责上下文',
    body: s.join('') + k.note({ x: 40, y: 440, w: 880, h: 64, lead: '另一种补法：', text: '相邻窗口扩展只取命中子块前后几块，适合没有清晰父结构的长文；父块太大时要先按预算截断。' }),
  });
};
