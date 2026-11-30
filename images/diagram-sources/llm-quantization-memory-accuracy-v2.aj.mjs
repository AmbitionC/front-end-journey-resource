export const meta = {
  name: 'llm-quantization-memory-accuracy-v2',
  article: 'knowledge/llm/basics/llm-quantization.md',
  alt: '量化的三个对象和权衡。权重量化（W8、W4）主要减小模型体积，最常用于单卡或边缘部署；激活量化（A8、A4）还能降低计算和中间张量带宽，但激活随输入变化，校准更难；KV Cache 量化不改变权重大小，却能降低随序列长度增长的缓存成本，长上下文和大批量时最重要。W4A16 表示 4-bit 权重、16-bit 激活。显存估算：权重字节约等于参数量乘位宽除以 8，70 亿参数 FP16 约 14 GB，INT4 理想值约 3.5 GB，真实还要加 scale、zero point、未量化层、KV Cache 和运行时开销。位宽降低通常减少内存和带宽，但速度取决于硬件内核，不一定更快；误差对任务不均匀，困惑度变化小不代表数学、代码、长上下文和工具参数同样稳定，要在目标任务上验收',
};

export default (k) => {
  const s = [];
  const obj = [['权重 W8 / W4', '模型体积变小\n单卡、边缘部署最常用', 'accent'], ['激活 A8 / A4', '计算和带宽也省\n随输入变化，校准更难', 'info'], ['KV Cache', '不减权重\n省随长度增长的缓存', 'warn']];
  obj.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 300, y: 120, w: 280, h: 96, title: t, sub, titleSize: 'body', tone, strong: i === 0 })));
  s.push(k.text({ x: 480, y: 244, text: 'W4A16 = 4-bit 权重 + 16-bit 激活；分组、对称性、保留哪些层也都算格式的一部分', size: 'label', anchor: 'middle', tone: 'muted' }));

  s.push(k.text({ x: 40, y: 284, text: '7B 模型只算权重：参数量 × 位宽 ÷ 8', size: 'label', tone: 'muted' }));
  const bars = [['FP16', 14, 'muted'], ['INT8', 7, 'info'], ['INT4', 3.5, 'accent']];
  bars.forEach(([t, gb, tone], i) => {
    const y = 300 + i * 40;
    s.push(k.text({ x: 40, y: y + 22, text: t, size: 'label', tone: 'muted' }));
    s.push(`<rect x="110" y="${y}" width="${gb * 26}" height="28" rx="4" fill="${k.color(tone)}" opacity="0.55"/>`);
    s.push(k.text({ x: 120 + gb * 26, y: y + 22, text: `≈ ${gb} GB`, size: 'label', tone: 'muted' }));
  });
  s.push(k.box({ x: 600, y: 296, w: 320, h: 116, title: '理想下界之外', sub: 'scale · zero point · 未量化层\nKV Cache · 运行时开销', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 550,
    title: '量化：省下的是内存和带宽，不一定是时间',
    subtitle: '速度取决于目标硬件有没有对应的低比特内核',
    body: s.join('') + k.note({ x: 40, y: 446, w: 880, h: 64, lead: '误差不均匀：', text: '困惑度没变不代表数学、代码、长上下文一样稳，要按任务验收。' }),
  });
};
