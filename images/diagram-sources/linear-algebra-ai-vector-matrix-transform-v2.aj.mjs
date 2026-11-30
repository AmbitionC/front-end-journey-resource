export const meta = {
  name: 'linear-algebra-ai-vector-matrix-transform-v2',
  article: 'knowledge/cs/algorithm/linear-algebra-ai.md',
  alt: 'AI 里常用的线性代数直觉。向量是方向加大小，也是特征的坐标；点积是投影长度，归一化后就是余弦相似度；矩阵是线性变换，每一列是一个基向量被送到的位置；矩阵乘法是变换的复合，先做右边的再做左边的。SVD 把任何矩阵拆成三步：V 转置先旋转到输入的主方向，Σ 沿各方向按奇异值缩放，U 再旋转到输出方向。另外三点：特征向量是变换下方向不变的向量；在 AI 里，embedding 相似度、注意力里的 Q 乘 K 转置、LoRA 的低秩分解都是这些概念；数值稳定靠归一化，并避免直接求逆',
};

export default (k) => {
  const s = [];
  const st = [['向量', '方向 + 大小\n也是特征的坐标', 'info'], ['点积', '投影长度\n归一化后是余弦', 'accent'], ['矩阵 = 线性变换', '每一列是一个\n基向量的去向', 'warn'], ['矩阵乘法 = 复合', 'AB 先做 B\n再做 A', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 130, w: 208, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 172], [x + 224, 172]] }));
  });
  s.push(k.panel({ x: 40, y: 250, w: 880, h: 140, label: 'SVD：任何矩阵 = 旋转 · 缩放 · 旋转' }));
  [['Vᵀ 旋转', '转到输入的\n主方向'], ['Σ 缩放', '各方向按奇异值\n拉伸或压扁'], ['U 旋转', '转到输出的\n方向']].forEach(([t, sub], i) => {
    const x = 56 + i * 288;
    s.push(k.box({ x, y: 292, w: 272, h: 84, title: t, sub, titleSize: 'label', tone: i === 1 ? 'accent' : 'info', strong: i === 1 }));
    if (i < 2) s.push(k.arrow({ points: [[x + 272, 334], [x + 288, 334]] }));
  });
  [['特征向量', '变换之后\n方向不变', 'muted'], ['在 AI 里', 'embedding 相似度 · QKᵀ\nLoRA 低秩分解', 'accent'], ['数值稳定', '先归一化\n避免直接求逆', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 420, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 640,
    title: '线性代数：向量、变换与分解',
    subtitle: '把矩阵当成对空间做的一个动作',
    body: s.join('') + k.note({ x: 40, y: 534, w: 880, h: 64, lead: '读矩阵：', text: '先看列，每一列告诉你一个基向量被送到了哪里。' }),
  });
};
