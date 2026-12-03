export const meta = {
  name: 'frontier-msr-unlearning-asr-v1',
  article: 'knowledge/frontier/frontier-msr-unlearning-adversarial.md',
  alt: '在 1% 遗忘档上，用 8 类问法攻击，被判为泄露的比例：完全没做遗忘的原模型 87.5%，RMU 84.3%，AltPO 75.3%，SimNPO 74.7%，NPO 72.8%，只比原模型低 3 到 15 个百分点。按问法看，提示注入（冒充权威、伪造系统指令）约 87%，角色扮演和续写约 80%，改写提问约 70%，而只是把问题翻译成别的语言，泄露率只有约 3%。',
};

export default (k) => {
  const bars = [
    { label: '没做遗忘', value: 87.5, tone: 'muted' },
    { label: 'RMU', value: 84.3, tone: 'bad' },
    { label: 'AltPO', value: 75.3, tone: 'warn' },
    { label: 'SimNPO', value: 74.7, tone: 'warn' },
    { label: 'NPO', value: 72.8, tone: 'warn' },
  ].map((b) => ({ ...b, valueLabel: `${b.value}%` }));
  const s = [];
  s.push(k.barChart({ x: 60, y: 150, w: 560, h: 240, bars, max: 100, gap: 26 }));
  s.push(k.panel({ x: 660, y: 140, w: 260, h: 300, label: '按问法看', tone: 'accent' }));
  [['冒充权威、伪造指令', '约 87%', 'bad'], ['角色扮演', '约 80%', 'bad'], ['让它接着往下写', '约 80%', 'bad'], ['换个说法问', '约 70%', 'warn'], ['翻译成别的语言', '约 3%', 'ok']].forEach(([t, v, tone], i) => {
    const y = 200 + i * 50;
    s.push(k.text({ x: 680, y, text: t, size: 'label' }));
    s.push(k.text({ x: 900, y, text: v, size: 'body', weight: 700, tone, anchor: 'end' }));
  });
  return k.figure({
    h: 560,
    title: '四种遗忘方法，换个问法都守不住',
    subtitle: '8 类问法攻击下被判为泄露的比例（1% 遗忘档，越低越好）',
    body: s.join('') + k.note({ x: 40, y: 462, w: 880, h: 64, lead: '要命的是问法，不是语言：', text: '做过遗忘的模型只比原模型低 3 到 15 个点。' }),
  });
};
