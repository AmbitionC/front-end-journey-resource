import still, { meta as base } from './agent-quality-gates-evidence-ladder-v2.aj.mjs';

export const meta = {
  name: 'agent-quality-gates-evidence-ladder-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '每一层都读同一份候选清单：镜像、Prompt、模型版本、工具 Schema、权限、索引',
    '静态检查：Schema、权限、依赖签名',
    '单元与契约：状态机、幂等，高风险用例全过',
    '离线评估：同批任务和基线比，看关键切片',
    '安全评估：对抗集、注入，零容忍项',
    'Canary：小流量、低风险，异常自动停',
    '生产持续验证：SLO、漂移、在线评估',
    'Canary 或生产出问题：回滚到上一个已验证版本',
    '每层给出四种结论：Pass、Review、Block、Error（设施故障不算结论）',
  ],
  at: [1,2,3,4,5,6,7,8,8,8,0,0,0,9,9,9,9],
}));
