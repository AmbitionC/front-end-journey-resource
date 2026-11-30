export const meta = {
  name: 'data-sampling-stratified-representative-v2',
  article: 'knowledge/data/processing/data-sampling.md',
  alt: '抽样设计流程。从目标总体开始，明确要回答的问题；抽样框是实际能抽到的名单，要检查有没有漏掉人群；然后分层随机抽取；再做代表性检查，对比样本和总体的分布；最后估计不确定性，给出置信区间。分层抽样的例子：A 层是大群体，总数 9000，抽 300，权重 30；B 层总数 900，抽 100，权重 9；C 层是稀少群体，总数 100，抽 50，权重 2。各层抽样率不同，汇总总体指标时要按权重 N_h / n_h 还原。另外三种情况：整群抽样先选门店或学校，群内相关会让有效样本变少；时间序列按时间切分，要覆盖周末和峰值；流式数据用蓄水池抽样，不需要知道总长度',
};

export default (k) => {
  const s = [];
  const st = [['目标总体', '要回答\n谁的问题', 'info'], ['抽样框', '能抽到的名单\n漏了哪些人', 'warn'], ['分层随机抽取', '各层内\n随机抽', 'accent'], ['代表性检查', '样本和总体\n分布对得上吗', 'muted'], ['不确定性', '置信区间\n不只给点估计', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.panel({ x: 40, y: 250, w: 880, h: 140, label: '分层抽样：抽样率不同，汇总时按权重 N_h / n_h 还原' }));
  [['A 层：大群体', '总数 9000，抽 300\n权重 30'], ['B 层', '总数 900，抽 100\n权重 9'], ['C 层：稀少群体', '总数 100，抽 50\n权重 2']].forEach(([t, sub], i) => s.push(k.box({ x: 56 + i * 288, y: 292, w: 272, h: 84, title: t, sub, titleSize: 'label', tone: i === 2 ? 'accent' : 'info' })));
  [['整群抽样', '先选门店或学校\n群内相关，有效样本变少', 'muted'], ['时间序列', '按时间切分\n覆盖周末和峰值', 'muted'], ['流式数据', '蓄水池抽样\n不用知道总长度', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 420, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 640,
    title: '抽样设计：从总体到不确定性',
    subtitle: '用可控成本回答总体的问题',
    body: s.join('') + k.note({ x: 40, y: 534, w: 880, h: 64, lead: '误区：', text: '样本量大不等于有代表性，抽样框漏掉的人群抽再多也补不回来。' }),
  });
};
