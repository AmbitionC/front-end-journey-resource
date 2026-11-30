export const meta = {
  name: 'probability-statistics-ai-distribution-estimation-v2',
  article: 'knowledge/cs/algorithm/probability-statistics-ai.md',
  alt: '从总体到决策的统计推断链。总体参数比如均值 μ 是固定但未知的；随机抽样每次得到不同的样本；样本统计量比如样本均值随抽样变化，有自己的抽样分布；据此给出点估计和 95% 置信区间；模型分数经过概率校准后，还要按业务成本选决策阈值。例子：从同一总体抽三次，样本均值分别是 10.2、9.7、10.4，各不相同。三个要点：95% 置信区间的含义是重复抽样时约 95% 的区间会盖住真值，不是真值有 95% 的概率落在这个区间里；Bayes 公式中后验正比于似然乘先验，基础率很关键；期望有线性性，E[X+Y] 等于 E[X] 加 E[Y]，不要求独立。阈值是业务决策，要按误报和漏报的成本来选',
};

export default (k) => {
  const s = [];
  const st = [['总体', '参数 μ 固定\n但未知', 'muted'], ['随机抽样', '每次抽到\n不同的样本', 'info'], ['样本统计量', 'x̄ 随抽样变\n有抽样分布', 'info'], ['估计与区间', '点估计\n+ 95% CI', 'accent'], ['决策阈值', '概率校准后\n按成本定', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 3 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.text({ x: 40, y: 256, text: '同一总体抽三次，样本均值各不相同：', size: 'label', tone: 'muted' }));
  [['样本 1', 'x̄ = 10.2'], ['样本 2', 'x̄ = 9.7'], ['样本 3', 'x̄ = 10.4']].forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 296, y: 270, w: 288, h: 58, title: t, sub, titleSize: 'label', tone: 'info' })));
  [['95% CI 的含义', '重复抽样约 95% 的区间盖住真值\n不是真值 95% 落在这里', 'warn'], ['Bayes', '后验 ∝ 似然 × 先验\n基础率很关键', 'muted'], ['期望的线性', 'E[X+Y] = E[X] + E[Y]\n不要求独立', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 360, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 580,
    title: '概率统计：用有限样本反推总体，再落到决策',
    subtitle: '损失、预测概率、实验区间和线上阈值都建立在这条链上',
    body: s.join('') + k.note({ x: 40, y: 476, w: 880, h: 64, lead: '阈值是业务决策：', text: '分数校准后，还要按误报和漏报的成本选阈值。' }),
  });
};
