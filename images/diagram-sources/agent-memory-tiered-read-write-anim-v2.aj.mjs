import still, { meta as base } from './agent-memory-tiered-read-write-v3.aj.mjs';

export const meta = {
  name: 'agent-memory-tiered-read-write-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '上下文窗口是本轮输入：当前任务、近期对话和召回信息',
    '窗口外还可有同任务检查点，长期存储可含情景、语义、感知记忆',
    '按当前权限和任务从获准的长期存储检索候选',
    '候选先核适用范围与版本，再装入上下文',
    '模型使用这些记忆完成任务',
    '用完后产生写入候选：哪些值得记住',
    '写入前校验授权、事实和保留政策，不通过就丢弃',
    '通过的更新进长期存储，过期或不可信的遗忘',
  ],
  at: [1,1,2,2,2,2,3,3,4,4,5,5,6,6,7,7,8,8,7,4,3,8,0],
}));
