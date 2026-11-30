export const meta = {
  name: 'frontier-deepseek-router-worker-v1',
  article: 'knowledge/frontier/frontier-deepseek-super-agent.md',
  alt: 'DeepSeek Super-agent 的架构：群消息、邮件、代码评审评论、CI 结果等事件先经过两级过滤，先用程序规则筛，再由模型判断要不要处理；然后交给一个常驻的 Router。Router 只负责和人对话、分派任务，不干活，可以用较轻量的模型；干活的是一批彼此隔离的 Worker，通常配最强的模型，不直接对人说话。Worker 订阅某个话题后，后续事件直接送给它，不再经过 Router。初步实验里完成时间中位数从 20.4 分钟降到 12.4 分钟。',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 128, text: '事件', size: 'label', tone: 'muted' }));
  ['群消息', '邮件', '代码评审评论', 'CI 结果'].forEach((t, i) => {
    const y = 144 + i * 62;
    s.push(k.box({ x: 40, y, w: 150, h: 46, title: t, titleSize: 'label', tone: 'muted' }));
    s.push(k.arrow({ points: [[190, y + 23], [236, 285]], tone: 'line' }));
  });
  s.push(k.box({ x: 236, y: 236, w: 176, h: 98, title: '两级过滤', titleSize: 'body', sub: '程序规则 → 模型判断', tone: 'info' }));
  s.push(k.arrow({ points: [[412, 285], [456, 285]], tone: 'accent' }));
  s.push(k.box({ x: 456, y: 128, w: 190, h: 56, title: '你', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[551, 236], [551, 184]], tone: 'accent' }));
  s.push(k.text({ x: 540, y: 216, text: '只在需要你时开口', size: 'note', tone: 'muted', anchor: 'end' }));
  s.push(k.box({ x: 456, y: 236, w: 190, h: 98, title: 'Router', titleSize: 'heading', sub: '一个，常驻，只分派', tone: 'accent', strong: true }));
  s.push(k.text({ x: 700, y: 128, text: 'Worker：最强模型，彼此隔离', size: 'label', tone: 'muted' }));
  ['Worker · 修 bug', 'Worker · 写文档', 'Worker · 查 CI'].forEach((t, i) => {
    const y = 144 + i * 80;
    s.push(k.arrow({ points: [[646, 285], [672, 285], [672, y + 28], [700, y + 28]], tone: 'accent' }));
    s.push(k.box({ x: 700, y, w: 220, h: 56, title: t, titleSize: 'label', tone: 'ok' }));
  });
  s.push(k.arrow({ points: [[324, 334], [324, 404], [810, 404], [810, 360]], tone: 'info' }));
  s.push(k.text({ x: 340, y: 432, text: '已被 Worker 订阅的话题：后续事件直接送过去，不再经过 Router', size: 'label', tone: 'info' }));
  return k.figure({
    h: 560,
    title: 'Super-agent：一个 Router 分派，一群 Worker 干活',
    subtitle: '由事件驱动，人只和 Router 打交道',
    body: s.join('') + k.note({ x: 40, y: 466, w: 880, h: 60, lead: '初步实验：', text: '完成时间中位数 20.4 → 12.4 分钟（合成负载，只作参考）' }),
  });
};
