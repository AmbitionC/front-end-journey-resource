import still, { meta as base } from './llm-long-context-working-context-v2.aj.mjs';

export const meta = {
  name: 'llm-long-context-working-context-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '声明窗口：接口允许的最大 token 数',
    '可运行长度：还受显存、KV Cache 和并发约束',
    '有效上下文：模型还能稳定利用的部分；窗口变大解决「放得进」，不解决「取得出」',
    '所以要装配工作上下文，而不是塞满窗口。先把原始材料去重、去样板',
    '检索证据时保留来源、时间和段落标识，再分成直接证据、背景和冲突证据',
    '按输入、期望输出和安全余量算预算',
    '工作上下文里约束固定在前，关键证据放在清晰的位置',
    '模型回答要引用证据，证据不足就说明',
    '校验引用，不命中就回到检索',
    '别只做针测试：把证据挪到开头、中间、结尾，再加干扰和冲突',
  ],
  at: [1,2,3,3,4,4,5,5,5,5,6,6,7,7,8,8,9,9,9,10],
}));
