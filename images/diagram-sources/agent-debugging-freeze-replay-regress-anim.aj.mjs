import still, { meta as base } from './agent-debugging-freeze-replay-regress-v2.aj.mjs';

export const meta = {
  name: 'agent-debugging-freeze-replay-regress-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '定义失败：哪条用例、期望什么、实际发生了什么',
    '冻结快照：模型版本、Prompt、工具返回、环境状态都存下来',
    '从 trace 还原因果链，找到第一个偏离的步骤',
    '在沙箱里按快照重放，确认能复现',
    '最小化：删掉无关步骤，留下最短的复现路径',
    '修最早的原因，而不是最后报错的地方',
    '把这条案例变成回归用例，防止再犯',
    '反例：跳过冻结直接改 Prompt，只是在追随机波动',
    '概率性失败要比通过率：同一批样本、同样次数，修复前 10 次错 3 次，修复后 10 次全过',
  ],
  at: [1,2,3,4,2,3,4,5,6,7,5,6,7,8,9,9,9,9,9,9,0],
}));
