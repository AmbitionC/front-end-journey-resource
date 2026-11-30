import still, { meta as base } from './agent-feedback-case-eval-canary-v2.aj.mjs';

export const meta = {
  name: 'agent-feedback-case-eval-canary-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '生产信号：线上 trace 和用户反馈',
    '分诊：去重、判断失败类型和影响面',
    '变成可重放案例：输入夹具、环境夹具、期望属性、禁止的副作用',
    '加入版本化评估集',
    '候选变更：一次只改一个组件',
    '离线评估：按任务成功、证据、工具、参数、权限、拒答、延迟、成本分别打分',
    '离线通过后进影子流量或金丝雀发布',
    '出现回归就暂停并回滚',
    '把这次回归的 trace 固化成新案例，回到评估集',
  ],
  at: [1,2,3,4,2,3,4,5,6,6,6,7,7,8,8,9,6,6,6,6,6,6,6,6,6,0],
}));
