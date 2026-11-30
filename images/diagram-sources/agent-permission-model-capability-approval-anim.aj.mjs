import still, { meta as base } from './agent-permission-model-capability-approval-v2.aj.mjs';

export const meta = {
  name: 'agent-permission-model-capability-approval-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'Agent 发起请求时带上四个属性：主体、资源、操作、环境',
    '策略决策点根据这四个属性做判断，不看工具列表里有没有',
    '低风险读取：发一张能力票据，写清工具、目标、只读、15 分钟有效、最多 20 次',
    '高风险写入：不直接放行，升级给人审批',
    '执行点每次调用都按票据和实际参数重新判断',
    '符合就放行，越界就拒绝',
    '放行和拒绝都写进审计日志',
  ],
  at: [1,1,1,1,1,2,2,3,3,3,3,3,3,4,3,4,5,5,5,6,6,6,6,7,7,7,0],
}));
