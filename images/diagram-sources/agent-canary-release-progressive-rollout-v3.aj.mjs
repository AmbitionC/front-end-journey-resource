export const meta = {
  name: 'agent-canary-release-progressive-rollout-v3',
  article: 'knowledge/llm/production/agent-canary-release.md',
  alt: 'Agent 灰度发布：先把模型、Prompt、工具契约、安全策略、检索索引、运行时镜像和路由策略固定成一个不可变的 release bundle，请求、Trace 和日志都记录 releaseId。按租户或会话稳定哈希分桶，同一对话不在版本间跳动；同一时间段里，控制组跑旧 bundle，Canary 跑新 bundle。门禁分四组同时看：质量（任务完成、输出合法、用户纠正）、安全（越权工具、敏感数据、严重事件）、可靠性（超时、重试、fallback）、效率（延迟、token、单位成功成本），每项既有绝对阈值也有相对控制组的差。扩流阶梯通常是内部、1%、5%、25%、50%、100%，每一级都要满足最小样本和观察窗口，扩流有冷却时间。模糊的质量退化先暂停、交给人判断；严重安全事件或错误率、延迟快速越线这类高置信信号才自动回滚，回滚是把流量路由回旧 bundle',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 260, h: 130, title: '不可变 release bundle', sub: '模型 · Prompt · 工具契约\n安全策略 · 检索索引\n镜像 digest · 路由策略', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.text({ x: 40, y: 284, text: 'Trace、日志、产物都记 releaseId', size: 'note', tone: 'sec' }));
  s.push(k.arrow({ points: [[300, 195], [330, 195]] }));
  s.push(k.box({ x: 330, y: 130, w: 170, h: 130, title: '稳定哈希分桶', sub: '按租户或会话\n同一对话不跳版本', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[500, 165], [530, 165]] }));
  s.push(k.arrow({ points: [[500, 225], [530, 225]], tone: 'warn' }));
  s.push(k.box({ x: 530, y: 130, w: 150, h: 60, title: '控制组 · 旧版', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 530, y: 200, w: 150, h: 60, title: 'Canary · 新版', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[680, 195], [710, 195]] }));
  s.push(k.box({ x: 710, y: 120, w: 210, h: 150, title: '四组门禁', sub: '质量 · 安全\n可靠性 · 效率\n绝对阈值 + 相对差', titleSize: 'body', tone: 'info', strong: true }));

  s.push(k.text({ x: 40, y: 326, text: '逐级扩流：每级都要够样本、够观察窗口，扩完有冷却', size: 'label', tone: 'muted', weight: 600 }));
  const steps = ['内部', '1%', '5%', '25%', '50%', '100%'];
  steps.forEach((t, i) => {
    const x = 40 + i * 148;
    s.push(k.box({ x, y: 340, w: 120, h: 48, title: t, titleSize: 'body', tone: i === 5 ? 'ok' : 'accent' }));
    if (i < 5) s.push(k.arrow({ points: [[x + 120, 364], [x + 148, 364]] }));
  });

  s.push(k.box({ x: 40, y: 412, w: 430, h: 72, title: '模糊的质量退化 → 先暂停', sub: '交给人判断，不靠平均分硬推', titleSize: 'body', tone: 'warn' }));
  s.push(k.box({ x: 490, y: 412, w: 430, h: 72, title: '严重安全事件、快速越线 → 自动回滚', sub: '把流量路由回旧 bundle，不是现场改配置', titleSize: 'body', tone: 'bad' }));

  return k.figure({
    h: 600,
    title: 'Agent 灰度：固定 bundle，对照着逐级扩流',
    subtitle: '小流量本身不等于安全；要有对照组、观察窗口、门禁和演练过的回滚',
    body: s.join('') + k.note({ x: 40, y: 508, w: 880, h: 64, lead: '相对差也要看：', text: '错误率从 0.1% 升到 0.4% 仍低于 1% 的绝对线，但相对退化了 300%，应该阻断。' }),
  });
};
