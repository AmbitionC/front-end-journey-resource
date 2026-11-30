import still, { meta as base } from './redis-data-types-order-uniqueness-v2.aj.mjs';

export const meta = {
  name: 'redis-data-types-order-uniqueness-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'String：单个值，INCR / GET 是 O(1)，适合计数器和缓存值',
    'Hash：字段唯一，HSET / HGET 是 O(1)，适合对象的多个字段',
    'List：按插入顺序、可重复，LPUSH / RPOP 是 O(1)，适合队列和最近 N 条',
    'Set：无序、成员唯一，适合去重和标签',
    'Sorted Set：按 score 排序、成员唯一，ZADD / ZRANK 是 O(log N)，适合排行榜',
    'Stream：按 ID 追加，适合消息日志和消费组',
    '先问访问模式：计数、按字段读、排队、去重、排名，还是可恢复的消费',
  ],
  at: [0,0,0,0,0,1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,4,4,4,5,5,5,5,5,6,6,6,6,6,7],
}));
