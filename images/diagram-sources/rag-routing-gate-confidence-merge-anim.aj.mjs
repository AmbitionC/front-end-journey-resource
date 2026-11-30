import still, { meta as base } from './rag-routing-gate-confidence-merge-v2.aj.mjs';

export const meta = {
  name: 'rag-routing-gate-confidence-merge-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '用户查询进来',
    '先过授权门禁，决定这个用户能查哪些索引',
    '没有权限：直接终止，不进入检索',
    '通过后交给路由器判断该去哪个索引',
    '路由器参考的信号：查询意图、实体、历史和各索引健康状态',
    '按置信度分三路。高置信：只查一路',
    '中置信：有界 fan-out，同时查几路但有上限',
    '低置信：abstain，不硬猜',
    '所有检索只在授权范围内的索引里做：文档、表格、代码、图；索引故障就退回关键词检索并标 degraded',
    '低置信时向用户提一个最小澄清问题',
    '多路结果用 RRF 融合，再按原问题 rerank',
  ],
  at: [1,2,2,3,3,4,4,5,5,6,6,6,6,7,7,8,8,9,9,9,9,9,9,9,9,10,10,11,11,0],
}));
