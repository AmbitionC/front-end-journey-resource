export const meta = {
  name: 'frontier-anthropic-pacing-loss-cases-v1',
  article: 'knowledge/frontier/frontier-anthropic-pacing-loss.md',
  alt: '两个例子说明预训练损失和真实能力对不上。左边：Claude 3.5、3.6、3.7 Sonnet 预训练损失几乎一样，Anthropic 内部能力分却是 130、133、140。右边：GPT-4.5 的预训练损失约 0.876，比 o3 的约 0.902 更低，按损失算更强；但能力分 GPT-4.5 是 137，o3 是 149。如果按损失设上限，会先拦下更弱的 GPT-4.5。',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 150, text: '损失几乎一样，能力分在涨', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 40, y: 170, w: 400, h: 200, max: 160, gap: 40, bars: [
    { label: '3.5 Sonnet', value: 130, tone: 'info', valueLabel: '130' },
    { label: '3.6 Sonnet', value: 133, tone: 'info', valueLabel: '133' },
    { label: '3.7 Sonnet', value: 140, tone: 'info', valueLabel: '140' },
  ] }));
  s.push(k.text({ x: 520, y: 150, text: '损失更低的，能力分反而更低', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 520, y: 170, w: 400, h: 200, max: 160, gap: 70, bars: [
    { label: 'GPT-4.5', value: 137, tone: 'bad', valueLabel: '137' },
    { label: 'o3', value: 149, tone: 'ok', valueLabel: '149' },
  ] }));
  s.push(k.text({ x: 520, y: 420, text: '损失：GPT-4.5 约 0.876，o3 约 0.902', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 40, y: 420, text: '纵轴：Anthropic 内部能力分（AECI）', size: 'label', tone: 'sec' }));

  return k.figure({
    h: 560,
    title: '预训练损失和真实能力，经常对不上',
    subtitle: '预训练之后练出来的本事，这个数反映不出来',
    body: s.join('') + k.note({ x: 40, y: 450, w: 880, h: 64, lead: '后果：', text: '按损失设上限，会先拦下 GPT-4.5，放过更强的 o3。' }),
  });
};
