import still, { meta as base } from './agent-resume-interview-evidence-funnel-v2.aj.mjs';

export const meta = {
  name: 'agent-resume-interview-evidence-funnel-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '1 简历成果要点：问题、方案、指标、优化写清楚',
    '2 作品集和产出物：能打开的代码、文档、评测数据',
    '3 技术筛选：基础题和小任务能独立做完',
    '4 Agent 系统设计：结构、接口、取舍讲得清',
    '5 评测和调试练习：给日志能定位问题、验证修复',
    '6 行为面试：协作里你具体做了什么',
    '六轮追问的都是同一个项目事实：代码、文档、评测记录',
    '数字要能追溯：拿不出证据的指标，系统设计和调试两轮一定会被问穿',
  ],
  at: [1,2,3,4,5,6,1,2,3,4,5,6,7,7,8],
}));
