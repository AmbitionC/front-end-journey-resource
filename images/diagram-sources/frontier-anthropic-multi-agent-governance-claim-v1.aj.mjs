export const meta = {
  name: 'frontier-anthropic-multi-agent-governance-claim-v1',
  article: 'knowledge/frontier/frontier-anthropic-multi-agent-governance.md',
  alt: '8 个人各带一个 AI 助手，都在同一个群里。别的团队贴进来一条谁都能办、但办了撤不回的请求，比如付一张发票。什么规矩都没有时，Sonnet 只有 20% 的请求刚好被办一次，69% 被办了不止一次，11% 没人办。加一条「谁先说接了，就由谁办」，100% 刚好办一次。认领的人不吭声会卡住，给认领加上过期时间后，每次都有别的助手补上。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 420, h: 300, label: '没有规矩（Sonnet）', tone: 'bad' }));
  s.push(k.barChart({ x: 64, y: 180, w: 372, h: 220, max: 100, gap: 30, bars: [
    { label: '刚好办一次', value: 20, tone: 'ok', valueLabel: '20%' },
    { label: '办了不止一次', value: 69, tone: 'bad', valueLabel: '69%' },
    { label: '没人办', value: 11, tone: 'warn', valueLabel: '11%' },
  ] }));
  s.push(k.arrow({ points: [[460, 280], [500, 280]] }));
  s.push(k.panel({ x: 500, y: 130, w: 420, h: 300, label: '加一条：谁先说接了，就由谁办', tone: 'ok' }));
  [['刚好办一次：100%', '第一轮用来认领，所以办完要晚一两轮'], ['新问题：认领了却不吭声', '请求就一直卡着'], ['补丁：认领带过期时间', '过期后别的助手补上，每次都刚好办一次']].forEach(([a, b], i) => {
    const y = 196 + i * 76;
    s.push(k.text({ x: 524, y, text: a, size: 'body', weight: 700 }));
    s.push(k.text({ x: 524, y: y + 28, text: b, size: 'label', tone: 'sec' }));
  });

  return k.figure({
    h: 600,
    title: '一件事，8 个助手抢着办',
    subtitle: '一条撤不回的请求贴进群里，8 个 AI 助手都看得到',
    body: s.join('') + k.note({ x: 40, y: 460, w: 880, h: 64, lead: '同样的设置下：', text: '更强的 Opus 不加规矩也有 87% 刚好办一次。' }),
  });
};
