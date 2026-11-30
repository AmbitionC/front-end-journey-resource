export const meta = {
  name: 'data-lineage-column-provenance-v2',
  article: 'knowledge/data/pipeline/data-lineage.md',
  alt: '数据血缘的核心实体与用途。两个输入 Dataset：pg://prod/orders（price、qty、user_id）和 pg://prod/users（id、region），被一次 Run 读取；Run 是 Job daily_revenue 的一次真实执行，记录输入、输出和统计；输出 Dataset 是 wh://dw/revenue_daily（amount、region）。列级血缘：amount 来自 orders.price 乘 orders.qty，region 来自 users.region。改上游字段之前，顺着血缘往下找受影响的下游：日报看板、模型特征、对账任务，结合 owner 和 SLA 判断影响范围。Dataset 的身份要能跨系统解析：同名的 orders 在不同库里可能是不同对象，名字要带上 namespace',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 240, h: 84, title: 'pg://prod/orders', sub: 'price · qty · user_id', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 40, y: 230, w: 240, h: 84, title: 'pg://prod/users', sub: 'id · region', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[280, 162], [330, 162], [330, 196], [360, 196]] }));
  s.push(k.arrow({ points: [[280, 272], [330, 272], [330, 238], [360, 238]] }));
  s.push(k.box({ x: 360, y: 150, w: 260, h: 134, title: 'Run（一次执行）', sub: 'Job：daily_revenue\n记录这次的输入输出\n行数 · 耗时 · 版本', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[620, 217], [680, 217]] }));
  s.push(k.box({ x: 680, y: 175, w: 240, h: 84, title: 'wh://dw/revenue_daily', sub: 'amount · region', titleSize: 'label', tone: 'info' }));
  s.push(k.text({ x: 40, y: 352, text: '列级血缘：amount ← orders.price × orders.qty；region ← users.region', size: 'label', tone: 'accent' }));
  s.push(k.text({ x: 40, y: 392, text: '改上游字段前，顺着血缘往下找受影响的：', size: 'label', tone: 'muted' }));
  [['日报看板', 'owner · SLA'], ['模型特征', '训练和在线都要看'], ['对账任务', '最近一次成功的 Run']].forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 296, y: 406, w: 288, h: 58, title: t, sub, titleSize: 'label', tone: 'warn' })));

  return k.figure({
    h: 600,
    title: '数据血缘：Run 连起输入和输出，列级映射找根因',
    subtitle: '回答两个问题：错误结果从哪来？上游变更会影响谁？',
    body: s.join('') + k.note({ x: 40, y: 496, w: 880, h: 64, lead: '身份要能跨系统解析：', text: '同名 orders 在不同库里可能是不同对象，要带 namespace。' }),
  });
};
