export const meta = {
  name: 'rag-multi-query-fusion-v2',
  article: 'knowledge/llm/rag/rag-multi-query.md',
  alt: 'Multi-Query 检索与融合。原问题先抽出受信任的约束（租户、产品、时间范围、关键实体和否定词）。模型输出结构化的有限个查询变体，每个变体有不同侧重；服务器重新附加 ACL 和元数据过滤，模型输出不能修改它们；执行前检查变体是否仍保留关键实体和否定词，跑偏的变体被拒绝。有效变体并行走关键词、向量或混合检索，受总超时约束，保存每个变体的排名列表。不同检索器的原始分数不能直接比较，用 RRF 按排名融合：每个文档得分是各列表中 1/(k+排名) 之和；变体有优先级时用加权 RRF，原查询权重更高。融合前后按 chunk ID 去重、合并近重复，保留来源多样性。查询只产生候选，不直接产生答案。变体数、单路 top-k、总候选、超时和费用都有预算',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 180, h: 160, title: '原问题', sub: '抽出约束\n租户 · 产品 · 时间\n关键实体 · 否定词', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[220, 210], [250, 210]] }));
  const v = [['变体 1', '原查询', 'info'], ['变体 2', '状态侧重', 'info'], ['变体 3', '同步侧重', 'info'], ['变体 4', '丢了实体 ✗', 'bad']];
  v.forEach(([t, sub, tone], i) => {
    const y = 112 + i * 54;
    s.push(k.box({ x: 250, y, w: 160, h: 44, title: `${t} · ${sub}`, titleSize: 'label', tone, dashed: tone === 'bad' }));
    if (tone !== 'bad') {
      s.push(k.arrow({ points: [[410, y + 22], [450, y + 22]] }));
      s.push(k.box({ x: 450, y, w: 150, h: 44, title: '检索 → 排名', titleSize: 'label', tone: 'muted' }));
      s.push(k.arrow({ points: [[600, y + 22], [640, y + 22]] }));
    }
  });
  s.push(k.text({ x: 450, y: 299, text: '约束检查不过：丢弃', size: 'label', tone: 'bad' }));
  s.push(k.box({ x: 640, y: 112, w: 280, h: 152, title: 'RRF 融合 + 去重', sub: 'Σ 1 / (k + 排名)\n原查询可加权\n按 chunk ID 去重', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[780, 264], [780, 300]] }));
  s.push(k.box({ x: 640, y: 300, w: 280, h: 56, title: '候选（不是答案）', titleSize: 'label', tone: 'ok' }));

  s.push(k.box({ x: 40, y: 380, w: 880, h: 56, title: '服务器重新附加 ACL 和元数据过滤；模型生成的变体改不了它们', titleSize: 'label', tone: 'warn', strong: true }));

  return k.figure({
    h: 560,
    title: 'Multi-Query：多个角度去找，再按排名融合',
    subtitle: '不同检索器的分数不能直接比，RRF 只看排名',
    body: s.join('') + k.note({ x: 40, y: 460, w: 880, h: 64, lead: '有预算：', text: '变体数、单路 top-k、总候选数、超时和费用都要设上限，超了就降级成单查询。' }),
  });
};
