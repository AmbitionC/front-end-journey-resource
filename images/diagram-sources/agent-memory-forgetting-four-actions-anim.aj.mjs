import still, { meta as base } from './agent-memory-forgetting-four-actions-v3.aj.mjs';

export const meta = {
  name: 'agent-memory-forgetting-four-actions-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '衰减 decay：可能有用但近期不重要，原记录不变，只是排序靠后',
    '过期 expire：超过 validTo，不再进当前视图，留下过期原因和时间',
    '替代 supersede：用户更正或来源更新，旧版本保留，只用新版本',
    '删除 delete：用户请求或撤回同意，原文、向量、索引、缓存都要删，只留 tombstone',
    '当前视图 = active、已授权、在有效期内；高风险调用前按快照版本复查',
  ],
  at: [0,0,0,0,0,1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,4,4,4,5],
}));
