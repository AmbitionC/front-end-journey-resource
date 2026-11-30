import still, { meta as base } from './agent-memory-tiered-read-write-v2.aj.mjs';

export const meta = {
  name: 'agent-memory-tiered-read-write-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '上下文窗口里只有工作记忆：当前任务正在用的信息',
    '窗口外是长期存储：情景记忆、语义记忆和多模态的感知记忆',
    '需要时按任务从长期存储检索',
    '把检索结果装入上下文，成为工作记忆的一部分',
    '模型使用这些记忆完成任务',
    '用完后产生写入候选：哪些值得记住',
    '写入前校验授权、事实和保留政策，不通过就丢弃',
    '通过的更新进长期存储，过期或不可信的遗忘',
  ],
  at: [1,1,2,2,2,2,3,3,4,4,5,5,6,6,7,7,8,8,7,4,3,8,0],
}));
