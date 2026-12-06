export const meta = {
  name: 'frontier-anthropic-pacing-loss-blindspot-v1',
  article: 'knowledge/frontier/frontier-anthropic-pacing-loss.md',
  alt: '模型训练分两段：先预训练，再做强化学习，最后得到能上线的模型。预训练损失只在第一段量得到，它看的是模型压缩文本有多好。强化学习带来的能力提升，这个数看不见。用它当限速标准有三个问题：看不见强化学习、容易被做手脚、会把各家逼去多做强化学习。Anthropic 建议再加上训练完的综合能力、模型能不能躲过监控、AI 给 AI 研发提了多少速，并由独立评估方来查。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 140, w: 240, h: 76, title: '预训练', titleSize: 'heading', sub: '读海量文本，学接下一个字', tone: 'info', strong: true }));
  s.push(k.box({ x: 360, y: 140, w: 240, h: 76, title: '强化学习', titleSize: 'heading', sub: '练写代码、做题、守规矩', tone: 'warn', strong: true }));
  s.push(k.box({ x: 680, y: 140, w: 240, h: 76, title: '上线的模型', titleSize: 'heading', sub: '用户真正用到的能力', tone: 'line' }));
  s.push(k.arrow({ points: [[280, 178], [360, 178]] }));
  s.push(k.arrow({ points: [[600, 178], [680, 178]] }));
  s.push(k.text({ x: 160, y: 250, text: '预训练损失：只量这一段', size: 'body', weight: 700, tone: 'accent', anchor: 'middle' }));
  s.push(k.text({ x: 480, y: 250, text: '这一段涨的本事，它看不见', size: 'body', weight: 700, tone: 'bad', anchor: 'middle' }));

  s.push(k.panel({ x: 40, y: 290, w: 420, h: 170, label: '拿它当限速标准，三个问题', tone: 'bad' }));
  ['① 看不见强化学习带来的提升', '② 容易做手脚，故意让它变难看', '③ 逼各家把力气挪去强化学习'].forEach((t, i) => {
    s.push(k.text({ x: 64, y: 350 + i * 36, text: t, size: 'body' }));
  });
  s.push(k.panel({ x: 500, y: 290, w: 420, h: 170, label: 'Anthropic 建议一起看', tone: 'ok' }));
  ['训练完的综合能力分', '模型能不能躲过监控', 'AI 给 AI 研发提了多少速'].forEach((t, i) => {
    s.push(k.text({ x: 524, y: 350 + i * 36, text: '＋ ' + t, size: 'body' }));
  });

  return k.figure({
    h: 600,
    title: '一个数字量不全模型有多强',
    subtitle: '预训练损失只看得见训练的前半段',
    body: s.join('') + k.note({ x: 40, y: 490, w: 880, h: 64, lead: '关键：', text: '多个指标一起看，再请不受利益影响的独立评估方来查。' }),
  });
};
