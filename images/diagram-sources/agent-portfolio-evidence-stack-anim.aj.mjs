import still, { meta as base } from './agent-portfolio-evidence-stack-v2.aj.mjs';

export const meta = {
  name: 'agent-portfolio-evidence-stack-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'GitHub 主页负责让人找到项目',
    '展开其中一个项目：每个作品条目都是一摞证据',
    '1 清晰问题：用户、痛点、成功标准；2 在线演示：打开就能跑',
    '3 README 讲清组件、数据流和取舍；4 评测集与结果要有基线对比',
    '5 Trace 记录每步调用、耗时和成本；6 失败分析写清案例、归因和改进',
    '7 写明权限边界和已知不足；8 环境、数据、一键启动可复现',
    '截图合集不是作品集：能跑、有评测、有失败分析，面试官才相信',
  ],
  at: [1,1,1,1,1,1,2,2,3,3,4,4,5,5,6,6,7],
}));
