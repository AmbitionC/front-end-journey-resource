export const meta = {
  name: 'llm-inference-params-sampling-v5',
  article: 'knowledge/llm/basics/llm-inference-params.md',
  alt: '生成每个 Token 时的采样流程：模型先给每个候选一个原始分数 logits，除以 Temperature 缩放，经 Softmax 变成概率分布，再可选地用 Top-K 或 Top-P 去掉长尾，对保留项重新归一化后按分布采样，或用 greedy 直接取最大。下方三个小图：Temperature 低时分布更尖锐、高时更平坦；Top-K 固定保留概率最高的 K 个；Top-P 按概率从高到低累加，保留累计达到 p 的最小集合，候选数随分布变化。参数支持和执行顺序以各家模型 API 为准',
};

export default (k) => {
  const s = [];
  const W = 133, G = 16;
  const st = [
    ['Logits', '每个候选一个\n原始分数', 'muted'],
    ['÷ Temperature', '除以 T\n缩放 logits', 'accent'],
    ['Softmax', '变成概率分布\n加起来等于 1', 'info'],
    ['Top-K / Top-P', '可选过滤\n去掉长尾候选', 'warn'],
    ['重新归一化', '保留项的概率\n重新加到 1', 'info'],
    ['采样', '按分布抽一个\n或 greedy 取最大', 'ok'],
  ];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * (W + G);
    s.push(k.box({ x, y: 112, w: W, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 5 }));
    if (i < 5) s.push(k.arrow({ points: [[x + W, 154], [x + W + G, 154]] }));
  });

  const P = [0.42, 0.21, 0.11, 0.07, 0.066, 0.064, 0.060];
  const lab = ['1', '2', '3', '4', '5', '6', '7'];
  // Temperature
  s.push(k.panel({ x: 40, y: 228, w: 280, h: 282, label: 'Temperature：改的是分布形状' }));
  s.push(k.barChart({ x: 60, y: 300, w: 110, h: 110, max: 0.8, gap: 6, showValues: false, bars: [0.78, 0.13, 0.05, 0.03, 0.01].map((v, i) => ({ label: lab[i], value: v, tone: 'accent' })) }));
  s.push(k.barChart({ x: 190, y: 300, w: 110, h: 110, max: 0.8, gap: 6, showValues: false, bars: [0.34, 0.25, 0.18, 0.13, 0.10].map((v, i) => ({ label: lab[i], value: v, tone: 'info' })) }));
  s.push(k.text({ x: 115, y: 466, text: '低 T：更尖锐', size: 'label', anchor: 'middle', tone: 'accent' }));
  s.push(k.text({ x: 245, y: 466, text: '高 T：更平坦', size: 'label', anchor: 'middle', tone: 'info' }));
  s.push(k.text({ x: 180, y: 494, text: '高 T 时低概率候选也可能被抽中', size: 'note', anchor: 'middle', tone: 'muted' }));

  // Top-K
  s.push(k.panel({ x: 340, y: 228, w: 280, h: 282, label: 'Top-K：固定保留 K 个' }));
  s.push(k.barChart({ x: 360, y: 300, w: 240, h: 110, max: 0.45, gap: 8, showValues: false, bars: P.map((v, i) => ({ label: lab[i], value: v, tone: i < 3 ? 'warn' : 'muted' })) }));
  s.push(k.arrow({ points: [[460, 290], [460, 412]], tone: 'warn', dashed: true, head: false }));
  s.push(k.text({ x: 480, y: 466, text: 'K = 3：只留前 3 个', size: 'label', anchor: 'middle', tone: 'warn' }));
  s.push(k.text({ x: 480, y: 494, text: '分布再平也只有 3 个候选', size: 'note', anchor: 'middle', tone: 'muted' }));

  // Top-P
  s.push(k.panel({ x: 640, y: 228, w: 280, h: 282, label: 'Top-P：累计概率到 p 为止' }));
  s.push(k.barChart({ x: 660, y: 300, w: 240, h: 110, max: 0.45, gap: 8, showValues: false, bars: P.map((v, i) => ({ label: lab[i], value: v, tone: i < 4 ? 'ok' : 'muted' })) }));
  s.push(k.arrow({ points: [[794, 290], [794, 412]], tone: 'ok', dashed: true, head: false }));
  s.push(k.text({ x: 780, y: 466, text: 'p = 0.8：留到第 4 个', size: 'label', anchor: 'middle', tone: 'ok' }));
  s.push(k.text({ x: 780, y: 494, text: '0.42 → 0.63 → 0.74 → 0.81', size: 'note', anchor: 'middle', tone: 'muted' }));

  return k.figure({
    h: 610,
    title: '采样参数：先改分布形状，再决定从哪些候选里抽',
    subtitle: '每生成一个 Token 都走一遍；Top-K 候选数固定，Top-P 候选数随分布变化',
    body: s.join('') + k.note({ x: 40, y: 530, w: 880, h: 52, lead: '以模型 API 为准：', text: '各家支持哪些参数、按什么顺序执行并不相同，上线前看文档并用评测集验证。' }),
  });
};
