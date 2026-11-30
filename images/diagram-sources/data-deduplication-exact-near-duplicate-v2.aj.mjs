export const meta = {
  name: 'data-deduplication-exact-near-duplicate-v2',
  article: 'knowledge/data/processing/data-deduplication.md',
  alt: '数据去重管线。原始记录先规范化，包括 Unicode 归一和空白处理，规则带版本；然后精确去重，业务键用唯一约束，内容用哈希；再找近重复候选，用 MinHash 加 LSH，只负责召回候选；最后复核确认，用精确相似度和业务规则判断。处置时保留每条来源记录和合并边，结果分为保留、关联到同一个 clusterId、逐字段合并、转人工复核。三种不同的相同：订单是业务单号相同，文档是内容相同，图片是近似相同。训练集和测试集之间也要跨集合去重，防止评估泄漏',
};

export default (k) => {
  const s = [];
  const st = [['原始记录', '多个来源\n格式不一', 'muted'], ['规范化', 'Unicode · 空白\n规则带版本', 'info'], ['精确去重', '业务键唯一约束\n内容哈希', 'accent'], ['近重复候选', 'MinHash + LSH\n只负责召回', 'warn'], ['复核确认', '精确相似度\n业务规则', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.arrow({ points: [[840, 214], [840, 260]] }));
  s.push(k.panel({ x: 40, y: 260, w: 880, h: 140, label: '处置：保留每条来源记录和合并边' }));
  [['保留', '确认不是重复'], ['关联', '归到同一个\nclusterId'], ['合并', '逐字段定策略\n不猜测'], ['人工复核', '阈值附近的\n交给人看']].forEach(([t, sub], i) => s.push(k.box({ x: 56 + i * 216, y: 302, w: 200, h: 84, title: t, sub, titleSize: 'label', tone: i === 3 ? 'warn' : 'muted' })));
  [['三种不同的「相同」', '订单：业务单号相同\n文档：内容相同 · 图片：近似相同', 'info'], ['防止评估泄漏', '训练集和测试集之间\n也要跨集合去重', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 430, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 650,
    title: '数据去重：先定义相同，再精确、近似两步走',
    subtitle: '不留规则和处置记录，去重就成了说不清的删除',
    body: s.join('') + k.note({ x: 40, y: 544, w: 880, h: 64, lead: '注意：', text: 'LSH 只找候选，阈值要用标注集校准，并分开看误合并和漏合并。' }),
  });
};
