export const meta = {
  name: 'frontier-google-commitment-tuning-dial-v1',
  article: 'knowledge/frontier/frontier-google-commitment-tuning.md',
  alt: 'Google 的承诺调优把强化学习和监督微调放到同一根旋钮上，旋钮叫承诺度 q，从 0 到 1。q 等于 0 就是带可验证奖励的强化学习，q 等于 1 相当于用模型自己采样、按答对可能性加权的推理过程做监督微调。q 越大，模型几乎答不对的题被放得越大，冷启动越快，但也越容易把错误标签背下来；q 越小越不怕错标签，但冷启动起不来。训练只要输入和正确答案，不需要人写的推理过程。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 150, w: 220, h: 72, title: 'q = 0', titleSize: 'heading', sub: '强化学习（RLVR）', tone: 'info', strong: true }));
  s.push(k.box({ x: 700, y: 150, w: 220, h: 72, title: 'q = 1', titleSize: 'heading', sub: '用自己的推理做微调', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[260, 186], [700, 186]], tone: 'accent' }));
  s.push(k.text({ x: 480, y: 172, text: '承诺度 q：一根旋钮', size: 'body', weight: 700, tone: 'accent', anchor: 'middle' }));
  s.push(k.text({ x: 480, y: 210, text: '越往右，几乎答不对的题被放大得越狠', size: 'label', tone: 'sec', anchor: 'middle' }));

  s.push(k.panel({ x: 40, y: 260, w: 420, h: 140, label: '往左拧（q 小）', tone: 'info' }));
  s.push(k.text({ x: 64, y: 322, text: '＋ 不容易把错标签背下来', size: 'body', tone: 'ok' }));
  s.push(k.text({ x: 64, y: 362, text: '－ 一开始全答错时，学不动', size: 'body', tone: 'bad' }));
  s.push(k.panel({ x: 500, y: 260, w: 420, h: 140, label: '往右拧（q 大）', tone: 'warn' }));
  s.push(k.text({ x: 524, y: 322, text: '＋ 从零起步也能很快学起来', size: 'body', tone: 'ok' }));
  s.push(k.text({ x: 524, y: 362, text: '－ 错的标签也会一起背下来', size: 'body', tone: 'bad' }));

  return k.figure({
    h: 560,
    title: '强化学习和微调，其实是一根旋钮的两头',
    subtitle: 'Google 的承诺调优：只给题目和答案，不给推理过程',
    body: s.join('') + k.note({ x: 40, y: 430, w: 880, h: 64, lead: '怎么用：', text: '在验证集上挑一个中间值，既能起步，又不怕错标签。' }),
  });
};
