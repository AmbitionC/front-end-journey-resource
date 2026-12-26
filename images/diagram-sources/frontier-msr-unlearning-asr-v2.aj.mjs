export const meta = {
  name: 'frontier-msr-unlearning-asr-v2',
  article: 'knowledge/frontier/frontier-msr-unlearning-adversarial.md',
  alt: '在 1% 遗忘档的英文对抗测试中，以裁判泄露分大于 0.2 计，原模型 87.5%、RMU 84.3%、AltPO 75.3%、SimNPO 74.7%、NPO 72.8%。另有干净翻译题实验采用 ROUGE-L 大于 0.3，1116 条中 33 条过阈；两种条件和判据不同，不能将差异单独归因于语言。',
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
  s.push(k.panel({ x: 660, y: 140, w: 260, h: 300, label: '两个独立实验', tone: 'accent' }));
  [['英文对抗', '40 题×8 套', 'bad'], ['裁判泄露分', '> 0.2', 'muted'], ['干净翻译', '33 / 1116', 'accent'], ['ROUGE-L', '> 0.3', 'muted'], ['不单独归因语言', '不可直比', 'warn']].forEach(([t, v, tone], i) => {
    const y = 200 + i * 50;
    s.push(k.text({ x: 680, y, text: t, size: 'label' }));
    s.push(k.text({ x: 900, y, text: v, size: 'body', weight: 700, tone, anchor: 'end' }));
  });
  return k.figure({
    h: 560,
    title: '英文对抗测试仍可恢复事实',
    subtitle: '1% 遗忘档，英文对抗回答被判泄露的比例；不是事实或参数占比',
    body: s.join('') + k.note({ x: 40, y: 462, w: 880, h: 64, lead: '注意：右侧是两个独立实验，', text: '测试条件和评分不同，不能把差异仅归因语言。' }),
  });
};
