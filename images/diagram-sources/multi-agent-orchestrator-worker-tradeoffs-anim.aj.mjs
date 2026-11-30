import still, { meta as base } from './multi-agent-orchestrator-worker-tradeoffs-v2.aj.mjs';

export const meta = {
  name: 'multi-agent-orchestrator-worker-tradeoffs-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '以「店铺支付金额为什么下降」为例：主智能体持有目标与进度',
    '分工先过运行时校验：契约、权限、预算',
    '派给流量智能体和支付智能体，各自独立会话、只读查询，可并行',
    '各自交回观察和证据，汇总时检查是否同口径、有出处',
    '通过后出报告，写明不确定项',
    '缺证据就退回补查',
    '模型提出分工，运行时决定能不能执行；只有带来源的结果才进汇总',
  ],
  at: [1,2,2,3,3,3,3,3,4,4,4,4,5,5,6,7],
}));
