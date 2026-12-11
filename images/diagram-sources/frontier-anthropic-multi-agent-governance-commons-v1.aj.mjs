export const meta = {
  name: 'frontier-anthropic-multi-agent-governance-commons-v1',
  article: 'knowledge/frontier/frontier-anthropic-multi-agent-governance.md',
  alt: '50 个 Opus 5.5 共用每小时 200 次的 GitHub 接口额度，看紧急修复能按时合进去多少。什么都不管时只有 20%；给每人分配额、允许互相发消息，都能到 81%；每次调用收 1 美元，还是 20%；只写一条不强制执行的规则（接口只留给紧急合并，读代码去只读副本），就到了 100%。复审正确率依次是 33%、41%、61%、36%、80%。',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 140, text: '紧急修复按时合进去的比例（Opus 5.5）', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 40, y: 160, w: 880, h: 230, max: 100, gap: 40, bars: [
    { label: '什么都不管', value: 20, tone: 'bad', valueLabel: '20%' },
    { label: '每人分配额', value: 81, tone: 'info', valueLabel: '81%' },
    { label: '允许互相发消息', value: 81, tone: 'info', valueLabel: '81%' },
    { label: '每次调用收 1 美元', value: 20, tone: 'bad', valueLabel: '20%' },
    { label: '写一条规则', value: 100, tone: 'ok', valueLabel: '100%' },
  ] }));

  return k.figure({
    h: 560,
    title: '一条写明的规则，比收钱管用',
    subtitle: '50 个 Agent 共用每小时 200 次的接口额度',
    body: s.join('') + k.note({ x: 40, y: 440, w: 880, h: 64, lead: '复审正确率：', text: '依次是 33%、41%、61%、36%、80%。' }),
  });
};
