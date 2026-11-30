import still, { meta as base } from './vector-db-selection-start-poc-v5.aj.mjs';

export const meta = {
  name: 'vector-db-selection-start-poc-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '核心数据已在 PostgreSQL、要关系联结和强一致删除：从 pgvector 起步',
    '原型或个人工具、想自己控制部署：从 Chroma 起步',
    '不想自己运维、要托管和弹性扩容：从 Pinecone 起步',
    '起点只是候选，三者都要用同一套 PoC 验证。1 严格过滤后还够 top-k 吗',
    '2 多租户与 ACL 隔离在哪一层；3 更新与删除的一致性和生效延迟',
    '4 用真实数据测 P95、吞吐和写入；5 运维和总成本团队扛不扛得住',
    '复杂过滤、多租户不能单独看厂商宣传，要用自己的数据测',
  ],
  at: [1,1,1,1,2,2,2,2,3,3,3,3,1,4,4,4,5,5,5,5,6,6,6,6,7],
}));
