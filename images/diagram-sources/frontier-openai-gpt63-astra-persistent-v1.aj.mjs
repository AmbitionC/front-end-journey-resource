export const meta = {
  name: 'frontier-openai-gpt63-astra-persistent-v1',
  article: 'knowledge/frontier/frontier-openai-gpt63-astra.md',
  alt: '同一个模型，多给时间能多做对多少。在一组提出时还没人解出的数学研究题上，最大思考强度下得分 67.3%，打开持续模式、每题最多给 24 小时后是 78.5%。在为定制 AI 芯片写高性能算子的测试上，从 60.8% 升到 76.5%。两项都是 OpenAI 内部最难的评测之一。',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 140, text: '数学研究题', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 40, y: 160, w: 400, h: 220, max: 100, gap: 60, bars: [
    { label: '最大思考强度', value: 67.3, tone: 'info', valueLabel: '67.3%' },
    { label: '持续模式', value: 78.5, tone: 'ok', valueLabel: '78.5%' },
  ] }));
  s.push(k.text({ x: 520, y: 140, text: '给 AI 芯片写算子', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 520, y: 160, w: 400, h: 220, max: 100, gap: 60, bars: [
    { label: '最大思考强度', value: 60.8, tone: 'info', valueLabel: '60.8%' },
    { label: '持续模式', value: 76.5, tone: 'ok', valueLabel: '76.5%' },
  ] }));
  return k.figure({
    h: 540,
    title: '多给几个小时，题能多做对一截',
    subtitle: '同一个模型，只是打开了持续模式',
    body: s.join('') + k.note({ x: 40, y: 430, w: 880, h: 64, lead: '持续模式：', text: '一个问题能连着做好几个小时，数学题每题最多给 24 小时。' }),
  });
};
