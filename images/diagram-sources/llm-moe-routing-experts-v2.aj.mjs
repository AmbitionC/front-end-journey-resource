export const meta = {
  name: 'llm-moe-routing-experts-v2',
  article: 'knowledge/llm/basics/llm-moe.md',
  alt: 'MoE 层的路由。稠密 Transformer 里每个 token 都经过同一个 FFN；MoE 层有多个专家，路由器（一个小线性层）对每个 token 算出专家 logits，softmax 后选 top-1 或 top-2，把 token 发给选中的少数专家，再按门控分数加权合并输出。所以总参数大、但每个 token 只激活一小部分参数。专家分工是训练中学出来的，不是人工规定的数学专家或代码专家。负载均衡很关键：大多数 token 涌向少数专家会让热门专家超出容量、其他专家学不到数据、设备等最慢的分片，训练时用每专家容量上限和负载均衡损失约束，超出容量的 token 被丢弃、重路由或填充。专家分布在不同 GPU 上，token 要先 all-to-all 通信再传回，瓶颈可能从计算变成通信。评估时要和相同推理预算的稠密模型比，而不是和相同总参数比',
};

export default (k) => {
  const s = [];
  const toks = ['tok 1', 'tok 2', 'tok 3'];
  toks.forEach((t, i) => s.push(k.box({ x: 40, y: 130 + i * 80, w: 110, h: 56, title: t, titleSize: 'label', tone: 'muted' })));
  s.push(`<path d="M 150 158 H 170 M 150 238 H 170 M 150 318 H 170 M 170 158 V 318" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  s.push(k.arrow({ points: [[170, 238], [200, 238]] }));
  s.push(k.box({ x: 200, y: 170, w: 170, h: 136, title: '路由器', sub: '小线性层\nlogits → softmax\n选 top-2', titleSize: 'body', tone: 'warn', strong: true }));

  const ex = [0, 1, 2, 3, 4, 5];
  const chosen = [1, 4];
  ex.forEach((e) => {
    const y = 116 + e * 46;
    const on = chosen.includes(e);
    s.push(k.box({ x: 450, y, w: 160, h: 38, title: `专家 ${e + 1}${on ? '  ✓' : ''}`, titleSize: 'label', tone: on ? 'accent' : 'muted', strong: on, dashed: !on }));
  });
  chosen.forEach((e) => s.push(k.arrow({ points: [[370, 238], [410, 238], [410, 135 + e * 46], [450, 135 + e * 46]], tone: 'accent' })));
  chosen.forEach((e) => s.push(k.arrow({ points: [[610, 135 + e * 46], [650, 135 + e * 46], [650, 238], [690, 238]], tone: 'accent' })));
  s.push(k.box({ x: 690, y: 186, w: 230, h: 104, title: '加权合并', sub: 'g₂·f₂(x) + g₅·f₅(x)\n门控分数做权重', titleSize: 'body', tone: 'ok', strong: true }));

  s.push(k.box({ x: 40, y: 400, w: 430, h: 64, title: '负载均衡：容量上限 + 均衡损失', sub: '超出容量的 token 被丢弃、重路由或填充', titleSize: 'label', tone: 'warn' }));
  s.push(k.box({ x: 490, y: 400, w: 430, h: 64, title: '系统成本：all-to-all 通信', sub: '专家在不同 GPU 上，瓶颈可能变成通信', titleSize: 'label', tone: 'info' }));

  return k.figure({
    h: 580,
    title: 'MoE：总参数很大，每个 token 只走少数专家',
    subtitle: '专家分工是训练里学出来的，不是人工指定的“数学专家”“代码专家”',
    body: s.join('') + k.note({ x: 40, y: 488, w: 880, h: 60, lead: '怎么比才公平：', text: '和相同推理预算的稠密模型比，而不是和相同总参数比。' }),
  });
};
