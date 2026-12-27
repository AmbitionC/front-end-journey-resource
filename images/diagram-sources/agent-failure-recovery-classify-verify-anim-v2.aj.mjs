import still, { meta as base } from './agent-failure-recovery-classify-verify-v4.aj.mjs';

export const meta = {
  name: 'agent-failure-recovery-classify-verify-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '出错先分类：瞬态限流、参数或计划无效、未知或部分副作用、策略拒绝',
    '可安全重试的瞬态失败：退避后再试；写入结果未知先对账',
    '参数或计划无效：重试没用，要修参数或重新规划',
    '结果未知、可能已有副作用：先对账，确认做没做过再决定',
    '策略拒绝或永久错误：停止，或升级给人',
    '先对账未知写入，再从可信检查点继续必要的步骤',
    '处理后核对外部终态，再判断能否报成功',
    '验收通过：得到已验证结果',
    '失败或证据不足：落到明确的未解决终态，不假装成功',
  ],
  at: [1,2,1,2,2,6,1,3,3,6,1,4,4,6,1,5,5,6,6,6,7,7,8,8,9,9,0],
}));
