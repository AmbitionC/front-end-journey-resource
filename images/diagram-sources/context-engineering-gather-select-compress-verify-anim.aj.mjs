import still, { meta as base } from './context-engineering-gather-select-compress-verify-v2.aj.mjs';

export const meta = {
  name: 'context-engineering-gather-select-compress-verify-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '收集：把可能有用的信息都找来，此时远超上下文预算',
    '筛选：丢掉重复、过期和没有权限的内容',
    '压缩：摘要或抽取要点，保留来源 ID，压到预算以内',
    '校验：放进去的每一段都在预算内、可追溯',
    '校验发现缺证据：回到收集阶段补',
  ],
  at: [5,1,2,3,4,2,3,4,0,0,2,3,1,4,0],
}));
