export const meta = {
  name: 'frontier-deepmind-literature-provenance-flow-v1',
  article: 'knowledge/frontier/frontier-deepmind-literature-provenance.md',
  alt: 'Dataset Curator 的流程：科学家和 Agent 先一起定好要抽哪些字段、单位和条件；主 Agent 下载论文全文和补充材料；再把论文分批交给多个子 Agent 并行抽取；每个数都要带上原文原句、页码、表格或单元格位置；最后用程序逐条核对抽出来的数和原文对不对得上。核对通过的结果流进表格，点任意一格就能跳回原文高亮位置。',
};

export default (k) => {
  const s = [];
  const steps = [
    ['① 先定表头', '要哪些字段、单位、条件', 'info'],
    ['② 拿全文', '正文、图表、补充表格', 'info'],
    ['③ 分批并行', '多个子 Agent 各读一批', 'warn'],
    ['④ 程序核对', '数和原文逐条比对', 'ok'],
  ];
  steps.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 225;
    s.push(k.box({ x, y: 140, w: 195, h: 76, title: t, titleSize: 'heading', sub, tone, strong: i === 3 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 195, 178], [x + 225, 178]] }));
  });

  s.push(k.panel({ x: 40, y: 260, w: 520, h: 170, label: '每个数都要带「出处」', tone: 'accent' }));
  [['数值', '统一好单位的那个数'], ['原句', '原文里一字不差的那句话'], ['位置', '第几页、哪张表，或哪个单元格']].forEach(([a, b], i) => {
    const y = 322 + i * 36;
    s.push(k.text({ x: 64, y, text: a, size: 'body', weight: 700 }));
    s.push(k.text({ x: 150, y, text: b, size: 'body', tone: 'sec' }));
  });
  s.push(k.panel({ x: 600, y: 260, w: 320, h: 170, label: '结果怎么用', tone: 'ok' }));
  ['一行行流进表格', '点任意一格，跳回原文高亮处', '可导出 CSV / Excel'].forEach((t, i) => {
    s.push(k.text({ x: 624, y: 322 + i * 36, text: '＋ ' + t, size: 'body' }));
  });

  return k.figure({
    h: 580,
    title: '读上千篇论文，每个数都能点回原文',
    subtitle: 'Dataset Curator：并行抽数据，抽完逐条对出处',
    body: s.join('') + k.note({ x: 40, y: 460, w: 880, h: 64, lead: '关键：', text: '核对这一步是确定性检查：抽出来的每一项，都要和指定的原文或图表对得上。' }),
  });
};
