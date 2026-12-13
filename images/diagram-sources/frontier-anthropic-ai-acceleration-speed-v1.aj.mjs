export const meta = {
  name: 'frontier-anthropic-ai-acceleration-speed-v1',
  article: 'knowledge/frontier/frontier-anthropic-ai-acceleration.md',
  alt: 'Anthropic 用一个能力指数（AECI）给历代模型打分，两年里从 133 涨到 186。2025 年 10 月以前，指数每年大约涨 15.3 分；之后每年大约涨 32.3 分，速度翻了一倍多。作者认为，一个重要原因是 Claude 开始帮着做 AI 研究。',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 140, text: '能力指数每年涨多少分', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 40, y: 160, w: 560, h: 230, max: 40, gap: 90, bars: [
    { label: '2025 年 10 月以前', value: 15.3, tone: 'info', valueLabel: '15.3 分/年' },
    { label: '2025 年 10 月以后', value: 32.3, tone: 'accent', valueLabel: '32.3 分/年' },
  ] }));
  s.push(k.box({ x: 650, y: 200, w: 270, h: 150, title: '133 → 186', titleSize: 30, sub: '最近两年，指数一共涨了 53 分', tone: 'accent', strong: true }));
  return k.figure({
    h: 540,
    title: '2025 年 10 月以后，涨得快了一倍',
    subtitle: 'Anthropic 用自家的能力指数给历代模型打分',
    body: s.join('') + k.note({ x: 40, y: 430, w: 880, h: 64, lead: '作者的解释：', text: 'Claude 开始帮着做 AI 研究，研究本身变快了。' }),
  });
};
