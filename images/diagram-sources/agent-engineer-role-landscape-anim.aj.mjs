import still, { meta as base } from './agent-engineer-role-landscape-v2.aj.mjs';

export const meta = {
  name: 'agent-engineer-role-landscape-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '应用方向：做面向用户的 Agent 功能和工具编排，证据是可运行功能和任务评测',
    '平台和运行时：模型接入、状态恢复、推理与成本，证据是接口文档和成本观测',
    '评估和质量：评测集、自动评估、上线回归门禁，各方向都依赖',
    '安全和治理：权限、审批、防注入、审计，各方向都依赖',
    '研究工程：训练数据和 RLHF / DPO 实验，证据是训练配置和能力回归结果',
    '这不是岗位分级或转型顺序，同一个人可以同时跨几个方向',
  ],
  at: [0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6],
}));
