export const meta = {
  name: 'data-observability-quality-signals-v2',
  article: 'knowledge/data/pipeline/data-observability.md',
  alt: '数据可观测性的闭环。五类信号：新鲜度，数据是不是按时到；数据量，行数是否突然变化；Schema，字段有没有增删改；质量规则，空值、范围、唯一性；血缘，上下游是谁。信号先映射到数据产品的 SLO，判断对下游的影响；然后告警，有明确 owner，按影响定优先级；再处置，隔离坏数据、发布门禁、回填；最后复盘并补充规则。另外两点：运行遥测和数据事实要分开看，任务成功不等于数据正确；Expectations 是可执行的契约，不通过就挡在发布之前',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 880, h: 140, label: '五类信号' }));
  [['新鲜度', '是否按时到'], ['数据量', '行数突变'], ['Schema', '字段增删改'], ['质量规则', '空值 · 范围\n唯一性'], ['血缘', '上下游是谁']].forEach(([t, sub], i) => s.push(k.box({ x: 56 + i * 172, y: 172, w: 160, h: 84, title: t, sub, titleSize: 'label', tone: 'info' })));
  s.push(k.arrow({ points: [[144, 270], [144, 300]] }));
  const st = [['映射到 SLO', '看对哪些下游\n有影响', 'accent'], ['告警', '有明确 owner\n按影响定优先级', 'warn'], ['处置', '隔离坏数据\n门禁 · 回填', 'warn'], ['复盘', '找根因\n补充规则', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 300, w: 208, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 342], [x + 224, 342]] }));
  });
  [['运行遥测 vs 数据事实', '任务成功不等于数据正确\n两类信号分开看', 'muted'], ['Expectations 是契约', '把预期写成可执行检查\n不通过就挡在发布前', 'ok']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 420, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 640,
    title: '数据可观测性：从信号到处置的闭环',
    subtitle: '告警要能说清影响谁、谁来处理',
    body: s.join('') + k.note({ x: 40, y: 534, w: 880, h: 64, lead: '优先级：', text: '技术信号映射到下游影响之后，告警才分得出轻重。' }),
  });
};
