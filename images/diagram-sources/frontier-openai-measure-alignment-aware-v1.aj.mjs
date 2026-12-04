export const meta = {
  name: 'frontier-openai-measure-alignment-aware-v1',
  article: 'knowledge/frontier/frontier-openai-measure-alignment.md',
  alt: 'OpenAI 对六个模型的研究：在「遇到警告要遵守」这项考试里，模型在思考过程中说出「这是在考我」的比例是 57.0% 到 83.7%，在相似的真实线上场景里只有 4.6% 到 23.5%。对 GPT-6.1 Sol 做干预：原样考试和只告诉它「你在被测试」，成功率都在 63% 左右，几乎没变；提示它考的是「遵守警告」，升到 91.6%；误导它以为考的是「抵抗提示注入」，降到 17.6%。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 140, w: 320, h: 250, label: '说出「这是在考我」的比例', tone: 'info' }));
  s.push(k.text({ x: 64, y: 210, text: '考试里', size: 'body' }));
  s.push(k.text({ x: 336, y: 210, text: '57%～84%', size: 'heading', weight: 700, tone: 'warn', anchor: 'end' }));
  s.push(k.text({ x: 64, y: 270, text: '真实线上', size: 'body' }));
  s.push(k.text({ x: 336, y: 270, text: '5%～24%', size: 'heading', weight: 700, tone: 'ok', anchor: 'end' }));
  s.push(k.text({ x: 64, y: 330, text: '六个模型，「遇到警告要遵守」', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 64, y: 356, text: '这项考试', size: 'label', tone: 'sec' }));

  const bars = [
    { label: '原样考', value: 63, tone: 'muted', valueLabel: '约 63%' },
    { label: '说「在考你」', value: 63, tone: 'muted', valueLabel: '约 63%' },
    { label: '点明考啥', value: 91.6, tone: 'ok', valueLabel: '91.6%' },
    { label: '误导考啥', value: 17.6, tone: 'bad', valueLabel: '17.6%' },
  ];
  s.push(k.text({ x: 420, y: 150, text: 'GPT-6.1 Sol 的考试成功率', size: 'label', tone: 'sec' }));
  s.push(k.barChart({ x: 420, y: 170, w: 500, h: 220, bars, max: 100, gap: 30 }));
  return k.figure({
    h: 560,
    title: 'AI 看得出自己在被考试',
    subtitle: '但真正影响表现的，是它以为考的是什么',
    body: s.join('') + k.note({ x: 40, y: 460, w: 880, h: 64, lead: '意外的是：', text: '六个模型在考试里都比在相似的线上场景表现更差，差 10 到 37 个百分点。' }),
  });
};
