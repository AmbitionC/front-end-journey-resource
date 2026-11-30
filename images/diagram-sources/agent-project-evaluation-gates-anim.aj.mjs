import still, { meta as base } from './agent-project-evaluation-gates-v3.aj.mjs';

export const meta = {
  name: 'agent-project-evaluation-gates-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '先固定比较基线：同一批任务、同一套标准',
    '① 质量要优于基线；没过就暂停扩量，修订后重评',
    '② 安全是硬门槛：越权、注入、副作用',
    '③ 灰度实测（Shadow / Canary）看业务结果有没有改善',
    '④ 算上 SLO 和全流程成本，净收益成立才逐步放量；放量后持续监控',
  ],
  at: [1,2,2,3,3,4,4,5,5,5,5,5,2,3,4,5,5,2,2,2,5],
}));
