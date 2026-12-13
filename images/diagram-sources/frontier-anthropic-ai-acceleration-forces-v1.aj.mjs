export const meta = {
  name: 'frontier-anthropic-ai-acceleration-forces-v1',
  article: 'knowledge/frontier/frontier-anthropic-ai-acceleration.md',
  alt: '论文用四股力量解释 AI 进步的快慢。往快里推的有两股：投入的研究人员和算力越来越多；AI 自己接手的研究工作越来越多，AI 越强、接手越多，形成一个越转越快的循环。往慢里拉的也有两股：好想法越来越难找；最难自动化的环节（比如判断哪个方向值得做的研究品味）会卡住整体速度。哪边更强，决定了进步是越来越快还是平稳增长。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 420, h: 300, label: '往快里推', tone: 'ok' }));
  [['人和算力越来越多', '算力每年约涨 5 倍，研究人员约 2 倍'], ['AI 接手越来越多研究', 'AI 越强，接手越多，循环越转越快']].forEach(([a, b], i) => {
    s.push(k.box({ x: 64, y: 180 + i * 120, w: 372, h: 92, title: a, titleSize: 'body', sub: b, tone: 'ok' }));
  });
  s.push(k.panel({ x: 500, y: 130, w: 420, h: 300, label: '往慢里拉', tone: 'warn' }));
  [['好想法越来越难找', '容易的早就被人想到了'], ['最难的环节卡脖子', '比如判断哪个方向值得做']].forEach(([a, b], i) => {
    s.push(k.box({ x: 524, y: 180 + i * 120, w: 372, h: 92, title: a, titleSize: 'body', sub: b, tone: 'warn' }));
  });
  return k.figure({
    h: 580,
    title: '四股力量，决定 AI 进步多快',
    subtitle: '两股往快里推，两股往慢里拉',
    body: s.join('') + k.note({ x: 40, y: 460, w: 880, h: 64, lead: '关键：', text: '推的力量大过拉的力量，进步就会越来越快。' }),
  });
};
