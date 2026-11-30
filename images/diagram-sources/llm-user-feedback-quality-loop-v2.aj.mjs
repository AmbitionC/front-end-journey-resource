export const meta = {
  name: 'llm-user-feedback-quality-loop-v2',
  article: 'knowledge/llm/dev/llm-user-feedback.md',
  alt: '用户反馈质量闭环。每条反馈先落成 FeedbackEvent：responseId、traceId、信号类型（点赞、点踩、改正、举报）、原因码、模型/Prompt/检索版本，以及分开授权的内容审阅和训练使用。六类信号：显式评分、用户改正、行为信号、业务结果、客服与安全事件、专家抽样，它们不直接相加，而是按任务、用户群、语言、风险和版本分层看。处理流水线：聚合去重、归因到可修的一层、抽样（随机样本加差评与高风险、低覆盖切片、新功能与漂移、正向对照）、按 rubric 人工标注并看一致性、进入离线评测、最后经实验、灰度和可回滚的发布。反馈是进入评测的证据，不是自动写回模型的训练命令',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 112, w: 880, h: 64, title: 'FeedbackEvent：responseId · traceId · 信号 · 原因码 · 模型/Prompt/检索版本', sub: '授权分开记：内容审阅 ≠ 训练使用', titleSize: 'label', tone: 'info', strong: true }));

  const sig = [['显式评分', '点赞 / 点踩'], ['用户改正', '改写 / 重试'], ['行为信号', '复制 / 放弃'], ['业务结果', '工单解决'], ['客服与安全', '举报 / 投诉'], ['专家抽样', '定期评审']];
  sig.forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 148, y: 204, w: 136, h: 60, title: t, sub, titleSize: 'label', tone: 'muted' })));
  s.push(k.text({ x: 480, y: 290, text: '不直接相加：按任务 · 用户群 · 语言 · 风险 · 版本分层看', size: 'label', anchor: 'middle', tone: 'warn' }));

  const steps = [['① 聚合去重', '同一会话只算一次'], ['② 归因', '定位到可修的那一层'], ['③ 抽样', '随机 + 差评高风险 + 漂移'], ['④ 人工标注', 'rubric + 一致性'], ['⑤ 离线评测', '进回归集'], ['⑥ 发布', '实验 → 灰度 → 可回滚']];
  steps.forEach(([t, sub], i) => {
    const x = 40 + (i % 3) * 304, y = 316 + Math.floor(i / 3) * 84;
    s.push(k.box({ x, y, w: 272, h: 60, title: t, sub, titleSize: 'label', tone: i === 5 ? 'ok' : 'accent', strong: i === 5 }));
    if (i % 3 < 2) s.push(k.arrow({ points: [[x + 272, y + 30], [x + 304, y + 30]] }));
  });
  s.push(k.arrow({ points: [[784, 376], [784, 388], [176, 388], [176, 400]] }));
  return k.figure({
    h: 590,
    title: '用户反馈：先变成证据，再进评测，最后才发布',
    subtitle: '一条点踩要能追到具体响应、具体版本、具体可修的那一层',
    body: s.join('') + k.note({ x: 40, y: 488, w: 880, h: 64, lead: '反馈不是训练命令：', text: '没有标注、评测和灰度，直接把点踩写回模型，等于让少数大声的用户替所有人调参。' }),
  });
};
