import still, { meta as base } from './rag-pipeline-production-loop-v4.aj.mjs';

export const meta = {
  name: 'rag-pipeline-production-loop-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '离线：从数据源拉取文档，带上来源和权限信息',
    '解析清洗：抽正文、表格和标题结构，去掉页眉页脚',
    '切块：按语义和结构切，保留标题路径和位置',
    'Embedding 后写入索引：向量和关键词索引都要带元数据',
    '在线：先改写问题，补全指代、拆开复合问题',
    '权限过滤：检索时就按用户权限过滤，不能等生成后再遮',
    '混合召回：从索引里同时做关键词和向量检索',
    '重排：用更贵的模型给候选重新打分，只留最相关的几段',
    '组装上下文：按预算放证据，每段带来源 ID',
    '生成并引用：答案每个结论都能指回证据，找不到就拒答',
    '每次问答记日志，和评测集一起用来发现问题',
    '根据评测结果回头调切块、检索和 Prompt，形成闭环',
  ],
  at: [0,1,2,3,4,4,2,3,4,4,7,0,5,6,7,8,9,10,6,7,8,9,10,11,11,12,0],
}));
