export const meta = {
  name: 'experiment-analysis-estimand-confidence-v2',
  article: 'knowledge/data/analysis/experiment-analysis.md',
  alt: '受控实验的分析链。看结果前先写好假设；确定随机化单位，比如用户或会话，分析单位要和它一致；定义 estimand，即要估计哪个效应，常用意向处理（ITT）；报告效应量和置信区间，包括绝对差和相对差；检查护栏指标，比如延迟、投诉、取消；最后决策：效应够大且护栏没有被破坏才上线。例子：转化率从 10.0% 到 10.3%，绝对提升 0.3 个百分点，相对提升 3%，要连同基线和置信区间一起报告。三个常见坑：功效和样本量要在实验前按最小可检测效应估算，并跑满业务周期；同时测的指标、变体和子群越多，偶然显著的概率越高，需要多重比较校正；分流比例和设计不一致（SRM）时，结果先别信。统计显著不等于值得做，决策要同时看效应大小、不确定性、业务阈值和护栏',
};

export default (k) => {
  const s = [];
  const st = [['假设', '看结果前\n先写好', 'muted'], ['随机化单位', '用户 · 会话\n分析单位一致', 'info'], ['estimand', '估计哪个效应\n常用 ITT', 'info'], ['效应与区间', '绝对差 · 相对差\n置信区间', 'accent'], ['护栏指标', '延迟 · 投诉\n取消', 'warn'], ['决策', '效应够大\n护栏没坏', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 149;
    s.push(k.box({ x, y: 130, w: 135, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 3 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 135, 172], [x + 149, 172]] }));
  });
  s.push(k.box({ x: 40, y: 246, w: 880, h: 84, title: '例：转化率 10.0% → 10.3%', sub: '绝对提升 0.3 个百分点，相对提升 3%\n要连同基线和置信区间一起报告', titleSize: 'label', tone: 'muted' }));
  [['功效与样本量', '实验前按最小可检测效应算\n跑满业务周期', 'info'], ['多重比较', '指标、变体、子群越多\n偶然显著越多', 'warn'], ['SRM 检查', '分流比例和设计不符\n结果先别信', 'bad']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 356, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 580,
    title: '实验分析：先定估计目标，再看效应和区间',
    subtitle: '不是把数据扔进显著性检验，而是先想清楚要回答什么',
    body: s.join('') + k.note({ x: 40, y: 472, w: 880, h: 64, lead: '显著 ≠ 值得做：', text: '要同时看效应大小、不确定性、业务阈值和护栏。' }),
  });
};
