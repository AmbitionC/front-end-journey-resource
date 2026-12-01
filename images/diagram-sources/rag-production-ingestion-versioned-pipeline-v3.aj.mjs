export const meta = {
  name: 'rag-production-ingestion-versioned-pipeline-v3',
  article: 'knowledge/llm/rag/rag-production-ingestion.md',
  alt: '版本化摄取流程。来源先登记 ID、版本和权限，再按变更类型分两条路：UPSERT 依次做取数校验、解析与分块、生成索引表示；DELETE 不经过解析和 embedding，先写持久删除标记，再按范围清理派生产物。两条路都汇入候选构建版本，经过完整性、版本、权限和质量门禁后切换路由，并核实路由实际指向。切换失败按合同回滚到已验证构建版本。无论用哪个版本，查询时都要再按删除标记和现行权限过滤，权限撤回直接作用在这一层，最后才得到可服务的有版本证据',
};

export default (k) => {
  const s = [];
  // 来源登记
  s.push(k.box({ x: 40, y: 140, w: 150, h: 178, title: '来源登记', sub: 'ID / 版本\n权限', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.text({ x: 230, y: 128, text: 'UPSERT：新增或修改', size: 'label', tone: 'info', weight: 600 }));
  s.push(k.text({ x: 230, y: 246, text: 'DELETE：删除（不走解析与 embedding）', size: 'label', tone: 'bad', weight: 600 }));
  s.push(k.arrow({ points: [[190, 170], [230, 170]], tone: 'info' }));
  s.push(k.arrow({ points: [[190, 288], [230, 288]], tone: 'bad' }));
  // UPSERT
  s.push(k.box({ x: 230, y: 140, w: 130, h: 60, title: '取数校验', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[360, 170], [380, 170]] }));
  s.push(k.box({ x: 380, y: 140, w: 130, h: 60, title: '解析与分块', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[510, 170], [530, 170]] }));
  s.push(k.box({ x: 530, y: 140, w: 170, h: 60, title: '生成索引表示', titleSize: 'label', tone: 'info' }));
  // DELETE
  s.push(k.box({ x: 230, y: 258, w: 210, h: 60, title: '持久删除标记', titleSize: 'label', tone: 'bad' }));
  s.push(k.arrow({ points: [[440, 288], [470, 288]] }));
  s.push(k.box({ x: 470, y: 258, w: 230, h: 60, title: '按范围清理派生产物', titleSize: 'label', tone: 'bad' }));
  // 候选构建
  s.push(k.arrow({ points: [[700, 170], [725, 170], [725, 200], [750, 200]] }));
  s.push(k.arrow({ points: [[700, 288], [725, 288], [725, 258], [750, 258]] }));
  s.push(k.box({ x: 750, y: 140, w: 170, h: 178, title: '候选构建版本', sub: '新版本先不上线', titleSize: 'body', tone: 'default' }));
  s.push(k.arrow({ points: [[835, 318], [835, 352], [130, 352], [130, 388]] }));
  // 第二行
  s.push(k.box({ x: 40, y: 388, w: 180, h: 88, title: '门禁检查', sub: '完整性 / 版本\n权限 / 质量', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[220, 432], [260, 432]] }));
  s.push(k.box({ x: 260, y: 388, w: 180, h: 88, title: '切换路由', sub: '并核实实际指向', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[440, 420], [480, 420]] }));
  s.push(k.box({ x: 480, y: 388, w: 220, h: 88, title: '查询时再过滤', sub: '删除标记 + 现行权限', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[700, 432], [740, 432]] }));
  s.push(k.box({ x: 740, y: 388, w: 180, h: 88, title: '可服务的证据', sub: '带版本可追溯', titleSize: 'label', tone: 'ok', strong: true }));
  // 第三行
  s.push(k.arrow({ points: [[350, 476], [350, 520]], dashed: true, tone: 'warn' }));
  s.push(k.box({ x: 260, y: 520, w: 180, h: 76, title: '失败：按合同回滚', sub: '回到已验证版本', titleSize: 'label', tone: 'warn', dashed: true }));
  s.push(k.arrow({ points: [[440, 558], [462, 558], [462, 456], [480, 456]], dashed: true, tone: 'warn' }));
  s.push(k.box({ x: 520, y: 520, w: 180, h: 76, title: '权限撤回', sub: '立即生效', titleSize: 'label', tone: 'bad' }));
  s.push(k.arrow({ points: [[610, 520], [610, 476]], tone: 'bad' }));

  return k.figure({
    h: 720,
    title: '生产级 RAG 摄取：每一步都有版本',
    subtitle: '删除不等重建，回滚也不能恢复已撤销的访问',
    body: s.join('') + k.note({ x: 40, y: 628, w: 880, h: 52, lead: '为什么查询时还要过滤：', text: '旧版本里可能还留着已删文档或已撤权限的切片。' }),
  });
};
