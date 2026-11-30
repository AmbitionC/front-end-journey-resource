import still, { meta as base } from './llm-alignment-four-layers-v3.aj.mjs';

export const meta = {
  name: 'llm-alignment-four-layers-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'SFT 监督微调：用示范数据教格式、对话模板、工具 schema；风险是长任务和工具出错时失灵',
    '偏好优化：用 A ≻ B 的偏好对，在没有唯一答案时选更好的回答；风险是 reward hacking',
    '原则、安全政策和红队：划清危险类别的边界，但覆盖不到新的绕过方式',
    '系统级控制：权限、工具白名单、审批、审计；权限给宽了，一次错误调用就是真实损失',
    '评估要同时看帮助性、真实性和安全',
  ],
  at: [0,0,0,0,1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,4,4,4,5],
}));
