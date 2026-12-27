import still, { meta as base } from './context-engineering-gather-select-compress-verify-v3.aj.mjs';

export const meta = {
  name: 'context-engineering-gather-select-compress-verify-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '收集：先校验授权范围，再取可能有用的候选，候选量可能超预算',
    '筛选：去重、去过期并复核权限，不越权取数',
    '压缩：摘要或抽取要点，保留来源 ID，压到预算以内',
    '校验：完整请求在预算内，每段可追溯且必要证据齐全',
    '校验发现缺证据：回到授权收集阶段，无法补则阻断或说明限制',
  ],
  at: [5,1,2,3,4,2,3,4,0,0,2,3,1,4,0],
}));
