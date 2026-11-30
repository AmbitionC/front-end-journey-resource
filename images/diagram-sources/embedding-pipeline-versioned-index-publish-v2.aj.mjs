export const meta = {
  name: 'embedding-pipeline-versioned-index-publish-v2',
  article: 'knowledge/data/pipeline/embedding-pipeline.md',
  alt: 'Embedding 管线和索引发布。上排：文档变更事件触发；解析与规范化，用内容哈希去重；版本化切块，记录文档、切块和版本；批量 embedding，记录模型版本。下排从右往左：质量校验，检查维度、空向量并抽样检索；写入影子索引，新索引和线上索引并行构建；原子切换别名；线上检索读新索引。每条向量都带 document_id、chunk_id、模型和版本元数据；旧索引保留，出问题把别名切回即可回滚。更换 embedding 模型必须全量重建索引，新旧模型的向量不能混在一起比较',
};

export default (k) => {
  const s = [];
  const r1 = [['文档变更事件', '新增 · 修改\n删除', 'muted'], ['解析与规范化', '格式统一\n内容哈希去重', 'info'], ['版本化切块', '文档 · 切块\n版本号', 'accent'], ['批量 embedding', '分批调用\n记录模型版本', 'warn']];
  r1.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 130, w: 208, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 172], [x + 224, 172]] }));
  });
  s.push(k.arrow({ points: [[816, 214], [816, 270]] }));
  const r2 = [['质量校验', '维度 · 空向量\n抽样检索', 'warn'], ['写入影子索引', '和线上索引\n并行构建', 'info'], ['原子切换别名', '一步切过去\n没有半新半旧', 'ok'], ['线上检索', '读新索引\n旧索引保留', 'muted']];
  r2.forEach(([t, sub, tone], i) => {
    const x = 712 - i * 224;
    s.push(k.box({ x, y: 270, w: 208, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 3) s.push(k.arrow({ points: [[x, 312], [x - 16, 312]] }));
  });
  [['每条向量带元数据', 'document_id · chunk_id\n模型 · 版本', 'info'], ['回滚', '旧索引还在\n别名切回即可', 'ok']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 400, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 620,
    title: 'Embedding 管线：版本化切块，影子索引发布',
    subtitle: '能重放、能回滚，才敢频繁更新',
    body: s.join('') + k.note({ x: 40, y: 514, w: 880, h: 64, lead: '换模型：', text: '必须全量重建索引，新旧模型的向量不能混在一起比较。' }),
  });
};
