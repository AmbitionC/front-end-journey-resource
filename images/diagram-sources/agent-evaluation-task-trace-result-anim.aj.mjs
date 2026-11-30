import still, { meta as base } from './agent-evaluation-task-trace-result-v2.aj.mjs';

export const meta = {
  name: 'agent-evaluation-task-trace-result-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '任务层：记录输入、初始状态和允许的工具，比如「改签且不得重复扣款」',
    '轨迹层：记录每次工具调用的名字、参数、返回值和副作用，检查有没有越权、写操作有没有幂等键',
    '结果层：看环境终态和用户看到的输出，订单、金额、通知都要对',
    '最后在同一任务集、同一配置下比较成功率、鲁棒性、效率和成本',
  ],
  at: [0,0,0,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,4,0],
}));
