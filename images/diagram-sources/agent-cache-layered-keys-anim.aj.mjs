import still, { meta as base } from './agent-cache-layered-keys-v2.aj.mjs';

export const meta = {
  name: 'agent-cache-layered-keys-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '请求先规范化，去掉 traceId 这类不影响结果的字段',
    'Key Builder：租户、模型、Prompt、工具 Schema、索引、策略的版本都进 key',
    '模型缓存：输入确定才复用，含时间敏感事实要带快照或不缓存',
    '工具缓存：按工具自己的新鲜度，有 ETag 就条件请求重验',
    '检索缓存：绑定 indexVersion 和 filters，新索引发布后 key 自然换掉',
    '结果缓存：命中后返回前仍要重查授权',
    '失效事件统一驱动四层：先发布新的不可变版本，让 key 自然切换',
    '副作用不进缓存：写操作、支付、发信靠幂等账本防重复',
  ],
  at: [1,2,2,3,3,3,4,4,4,5,5,5,6,6,6,7,8],
}));
