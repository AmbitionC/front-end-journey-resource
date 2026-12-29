import still, { meta as base } from './agent-event-driven-envelope-consumer-dlq-v3.aj.mjs';

export const meta = {
  name: 'agent-event-driven-envelope-consumer-dlq-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '生产者产生事件',
    '包进事件信封：source、id、类型、版本、correlation id',
    '写进持久队列',
    '消费者在同一个事务里处理。第一步：按 source + id 去重',
    '比对 expectedVersion，版本不对说明顺序乱了',
    '写投影并标记已处理，两件事一起提交',
    '产出已验证的 observation 给 Agent',
    '处理失败先分类',
    '可恢复的退避重试',
    '不可恢复的进死信队列',
    '先确认原处理与副作用；原事件安全重投保留 ID，新纠正事件用新 ID 并关联原操作',
  ],
  at: [1,2,2,3,3,4,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,0],
}));
