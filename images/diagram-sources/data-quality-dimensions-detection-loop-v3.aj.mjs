export const meta = {
  name: 'data-quality-dimensions-detection-loop-v3',
  article: 'knowledge/data/processing/data-quality.md',
  alt: '数据质量检查流水线。新到的一批数据先过契约门禁，检查 schema、类型和必填字段；再逐条跑维度检查；然后和历史比较分布漂移，比如均值和缺失率；全部通过才发布给下游。维度检查或漂移检测失败的数据进入隔离区，不污染下游，并通知 owner 修复。五个维度都要写成可执行的检查：完整性看缺失率和必填为空；有效性看取值范围和格式；唯一性看主键重复；一致性看跨表能否对上；及时性看数据是否准时到达。处理缺失值前调查缺失机制：完全随机缺失、随机缺失、非随机缺失难以仅凭观察数据确定，机制不确定时要作敏感性分析，不能一律填 0 或直接删掉',
};

export default (k) => {
  const s = [];
  const st = [['新到数据', '一批或一段流', 'muted'], ['契约门禁', 'schema · 类型\n必填字段', 'info'], ['维度检查', '下面五项\n逐条跑', 'info'], ['分布漂移', '和历史比\n均值 · 缺失率', 'warn'], ['发布', '通过才给下游', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.arrow({ points: [[480, 214], [480, 250]], tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[660, 214], [660, 250]], tone: 'bad', dashed: true }));
  s.push(k.box({ x: 380, y: 250, w: 380, h: 58, title: '隔离区 quarantine', sub: '不污染下游，通知 owner 修复', titleSize: 'label', tone: 'bad' }));
  s.push(k.text({ x: 40, y: 346, text: '五个维度都要写成可执行的检查：', size: 'label', tone: 'muted' }));
  [['完整性', '缺失率\n必填为空'], ['有效性', '取值范围\n格式'], ['唯一性', '主键重复'], ['一致性', '跨表对得上'], ['及时性', '是否准时到达']].forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 180, y: 360, w: 160, h: 84, title: t, sub, titleSize: 'label', tone: 'info' })));

  return k.figure({
    h: 580,
    title: '数据质量：门禁、维度检查、漂移检测，失败就隔离',
    subtitle: '把“数据好不好”变成每批都会跑的检查',
    body: s.join('') + k.note({ x: 40, y: 476, w: 880, h: 64, lead: '缺失先查机制：', text: 'MCAR/MAR/MNAR 不一定可识别；不确定时作敏感性分析。' }),
  });
};
