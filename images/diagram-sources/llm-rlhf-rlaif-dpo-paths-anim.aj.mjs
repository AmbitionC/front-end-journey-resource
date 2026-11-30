import still, { meta as base } from './llm-rlhf-rlaif-dpo-paths-v2.aj.mjs';

export const meta = {
  name: 'llm-rlhf-rlaif-dpo-paths-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '三条路线都从偏好样本出发：同一个 prompt 下，chosen 比 rejected 好',
    'RLHF：先由人工对回答排序',
    '用排序数据训练奖励模型 r(x, y)，给回答打分',
    '用 PPO 按奖励更新策略，KL 约束防止偏离参考模型太远；风险是奖励投机、不稳定、成本高',
    'RLAIF：人只定原则，由 AI 来比较回答',
    '同样训练奖励模型再做强化学习；更便宜，但也会更便宜地复制反馈偏差',
    'DPO：直接用偏好对和参考策略，不训练奖励模型',
    '用带 β 的直接偏好损失更新策略；风险是离线数据覆盖不足',
  ],
  at: [1,2,2,2,5,7,2,2,3,3,4,4,4,5,5,6,6,6,6,6,7,7,8,8,8,8,8,0],
}));
