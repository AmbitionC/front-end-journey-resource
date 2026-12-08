export const meta = {
  name: 'frontier-google-social-reasoning-results-v1',
  article: 'knowledge/frontier/frontier-google-social-reasoning.md',
  alt: '三组结果。总分：人类基线 89.8 分，12 个模型里最高 83.7 分。用户带偏见时：模型平均掉 7.7 分，人类只掉 3.6 分。用户讲得更细时：模型平均分从 74.2 升到 80.1，和人类的差距缩小了 22%。',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 150, text: '总分：最强的模型也不如人', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 40, y: 170, w: 260, h: 200, max: 100, gap: 40, bars: [
    { label: '人类', value: 89.8, tone: 'ok', valueLabel: '89.8' },
    { label: '最强模型', value: 83.7, tone: 'info', valueLabel: '83.7' },
  ] }));
  s.push(k.text({ x: 350, y: 150, text: '用户带偏见，掉多少分', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 350, y: 170, w: 260, h: 200, max: 10, gap: 40, bars: [
    { label: '人类', value: 3.6, tone: 'ok', valueLabel: '-3.6' },
    { label: '模型平均', value: 7.7, tone: 'bad', valueLabel: '-7.7' },
  ] }));
  s.push(k.text({ x: 660, y: 150, text: '讲得更细，模型平均分', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 660, y: 170, w: 260, h: 200, max: 100, gap: 40, bars: [
    { label: '讲得简略', value: 74.2, tone: 'warn', valueLabel: '74.2' },
    { label: '讲得详细', value: 80.1, tone: 'ok', valueLabel: '80.1' },
  ] }));

  return k.figure({
    h: 540,
    title: '隔着用户看人，模型差在哪',
    subtitle: '12 个模型、1,200 段模拟经历的测试结果',
    body: s.join('') + k.note({ x: 40, y: 430, w: 880, h: 64, lead: '读法：', text: '用户带着偏见讲，模型比人更容易被带偏；用户讲得越细，模型越准。' }),
  });
};
