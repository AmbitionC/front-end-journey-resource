import still, { meta as base } from './agent-failure-recovery-classify-verify-v3.aj.mjs';

export const meta = {
  name: 'agent-failure-recovery-classify-verify-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '出错先分类：瞬态限流、参数或计划无效、未知或部分副作用、策略拒绝',
    '瞬态或限流：退避后重试，受总次数和 deadline 限制',
    '参数或计划无效：重试没用，要修参数或重新规划',
    '结果未知、可能已有副作用：先对账，确认做没做过再决定',
    '策略拒绝或永久错误：停止，或升级给人',
    '恢复后从持久检查点继续，不从头重来',
    '继续之前做独立验收，不信执行者的自述',
    '验收通过：得到已验证结果',
    '失败或证据不足：落到明确的未解决终态，不假装成功',
  ],
  at: [1,2,1,2,2,6,1,3,3,6,1,4,4,6,1,5,5,6,6,6,7,7,8,8,9,9,0],
}));
