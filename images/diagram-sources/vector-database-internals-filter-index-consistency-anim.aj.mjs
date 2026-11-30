import still, { meta as base } from './vector-database-internals-filter-index-consistency-v2.aj.mjs';

export const meta = {
  name: 'vector-database-internals-filter-index-consistency-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '精确 kNN：遍历过滤后的全部候选，是 ANN 的标准答案',
    'HNSW：多层邻接图，查询快，但占内存、增删会膨胀',
    'IVFFlat：先聚类分桶、只扫 probes 个桶；近似搜索用可测量的 recall 换速度',
    '后过滤：ANN 先取 top-k 再丢掉不匹配的，稀疏租户可能凑不够 k 条',
    '前过滤：先圈出合法集合，但子集上 ANN 未必好走，可用分区或局部索引',
    '写入一致性：同事务或 outbox 驱动带版本的索引，只认权威版本',
    '删除与授权：删除要传到索引、缓存和副本，租户条件不可绕过',
    '评估：先跑精确 top-k 当答案，再比 recall@k、无结果率、尾延迟和成本',
  ],
  at: [1,2,3,3,4,4,4,4,4,4,4,5,5,5,5,5,5,6,7,8],
}));
