import still, { meta as base } from './build-agent-framework-runtime-boundaries-v2.aj.mjs';

export const meta = {
  name: 'build-agent-framework-runtime-boundaries-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '运行循环从调用模型开始；模型只提出动作',
    '权限检查按策略给出允许、拒绝或要确认',
    '执行工具：工具注册表管 Schema 和超时',
    '校验工具结果',
    '校验通过才写回状态：进度、工具结果、恢复点',
    '装配下一轮上下文，跨会话记忆按需检索',
    '进入下一轮，直到满足终止条件：完成、失败或超预算',
    '模型提出动作，运行时负责执行',
  ],
  at: [2,2,1,1,2,2,3,3,4,4,5,5,6,6,7,1,1,6,6,3,3,7,7,5,5,8],
}));
