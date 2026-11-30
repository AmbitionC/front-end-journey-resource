export const meta = {
  name: 'rag-index-versioning-blue-green-v2',
  article: 'knowledge/llm/rag/rag-index-versioning.md',
  alt: 'RAG 索引的蓝绿发布。每次构建先写清单：indexVersion、源数据水位、解析器、分块策略、embedding 模型、schema 版本和 ACL 快照，生成不可变的构建 ID。V2 从原始解析产物重建，双写只在短窗口内带事件 ID 进行。先做影子查询，再过质量门禁：结构检查、检索 Recall@K 和 nDCG、答案忠实度、ACL 回归为零、运维指标。通过后用别名原子切换，缓存键里带 indexVersion。回滚就是把别名指回 V1，V1 在宽限期内保持只读，V2 隔离排查；宽限期过后才回收旧索引',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 112, w: 880, h: 64, title: '构建清单 → 不可变构建 ID', sub: 'indexVersion · 源数据水位 · 解析器 · 分块策略 · embedding 模型 · schema · ACL 快照', titleSize: 'label', tone: 'info', strong: true }));

  s.push(k.box({ x: 40, y: 212, w: 200, h: 84, title: 'V1（蓝）', sub: '线上在用', titleSize: 'body', tone: 'muted' }));
  s.push(k.box({ x: 40, y: 330, w: 200, h: 84, title: 'V2（绿）', sub: '从原始解析产物重建\n短窗口双写带事件 ID', titleSize: 'body', tone: 'accent', strong: true }));

  s.push(k.box({ x: 290, y: 330, w: 170, h: 84, title: '影子查询', sub: '真实流量复制\n不返回用户', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[240, 372], [290, 372]] }));
  s.push(k.box({ x: 510, y: 212, w: 200, h: 202, title: '质量门禁', sub: '结构检查\nRecall@K · nDCG\n答案忠实度\nACL 回归 = 0\n运维指标', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[460, 372], [510, 372]] }));

  s.push(k.box({ x: 760, y: 212, w: 160, h: 84, title: '别名原子切换', sub: '缓存键带版本', titleSize: 'label', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[710, 254], [760, 254]], tone: 'ok' }));
  s.push(k.box({ x: 760, y: 330, w: 160, h: 84, title: '回滚', sub: '别名指回 V1\nV2 隔离排查', titleSize: 'label', tone: 'bad' }));
  s.push(k.arrow({ points: [[840, 296], [840, 330]], tone: 'bad', dashed: true }));

  return k.figure({
    h: 540,
    title: '索引版本化：新索引旁路建好、验过，再一次性切换',
    subtitle: '回滚只是改一个别名，所以旧版本在宽限期内不能删',
    body: s.join('') + k.note({ x: 40, y: 442, w: 880, h: 64, lead: '宽限期：', text: 'V1 保持只读、随时可切回；宽限期过后才回收旧索引。原地覆盖重建等于没有回滚路径。' }),
  });
};
