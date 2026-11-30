import still, { meta as base } from './agent-subagent-contract-envelope-v2.aj.mjs';

export const meta = {
  name: 'agent-subagent-contract-envelope-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '用户只和主 Agent 对话，主 Agent 拥有会话、负责最终交付',
    '主 Agent 写调用合同：目标与验收标准、输入快照、最小工具集、预算和 done-when',
    'Subagent 在隔离上下文里先观察',
    '再动手工作',
    '交付前自查验收',
    '交回结果信封：completed 或 blocked，带 claims、evidence、artifacts 和风险',
    '主 Agent 重新校验 schema、来源和副作用，再合并',
    '权限只能收窄：主 Agent 不能委派自己无权做的事',
  ],
  at: [1,1,1,2,2,3,3,3,4,5,4,5,6,6,7,8],
}));
