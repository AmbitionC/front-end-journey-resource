import still, { meta as base } from './rag-cache-layer-keys-invalidation-v2.aj.mjs';

export const meta = {
  name: 'rag-cache-layer-keys-invalidation-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'RAG 链路上每层都能缓存：Embedding、召回、重排、上下文、答案，每层一把键',
    '来源文档变更或删除：相关层立即删，不等 TTL',
    'ACL 权限变化：同样立即删，避免越权读到旧缓存',
    '索引切换：键里带索引版本，新请求自然 miss',
    'reranker 升级：键带版本，重排及之后的层自然 miss',
    '生成模型升级：只影响答案层，键带版本自然 miss',
    'Prompt 变化：上下文和答案层的键带版本，自然 miss',
    'Embedding 模型变化：向量全部重算，索引重建',
  ],
  at: [1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,2,2,3,3,4,4,5,5,6,6,7,7,8,8,0],
}));
