import still, { meta as base } from './agent-coding-repo-loop-v2.aj.mjs';

export const meta = {
  name: 'agent-coding-repo-loop-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '先写下任务和验收标准：做完的定义要能检查',
    '读仓库：看当前状态、相关文件和已有测试，不凭印象改',
    '做计划：改哪里、用什么命令验证，先想清楚',
    '建检查点并进入隔离 worktree：记下 HEAD 和受保护文件，主干不受影响',
    '打补丁：只做完成任务所需的最小改动',
    '验证：格式化、类型检查、单元测试、集成测试依次跑',
    '验证失败：回到补丁修复，再重新跑一遍',
    '验证通过还不够：对照验收标准逐条审 diff，看有没有越界',
    '交付：附上实际改动和真实跑过的验证命令与结果',
  ],
  at: [1,2,2,3,3,4,4,4,4,5,6,6,8,8,7,9,9,0],
}));
