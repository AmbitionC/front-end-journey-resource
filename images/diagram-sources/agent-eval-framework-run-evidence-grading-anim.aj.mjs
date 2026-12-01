import still, { meta as base } from './agent-eval-framework-run-evidence-grading-v3.aj.mjs';

export const meta = {
  name: 'agent-eval-framework-run-evidence-grading-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '任务用例给出输入、初始状态和成功规则',
    '评测执行器先把隔离环境恢复到初始状态，再输入任务',
    '被测 Agent 调用工具，环境保存实际变化',
    '评测系统在 Agent 之外记录执行轨迹',
    '再读取环境终态，形成状态快照',
    '成功规则（含隐藏验收条件）和两类证据一起交给评分器',
    '评分器给出分数和理由，形成评测报告',
  ],
  at: [1,1,2,2,3,3,3,3,4,4,5,4,5,6,6,6,6,6,6,7,7,7],
}));
