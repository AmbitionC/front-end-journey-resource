import still, { meta as base } from './rag-testing-layers-golden-gate-v2.aj.mjs';

export const meta = {
  name: 'rag-testing-layers-golden-gate-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '最底层是单元测试：分块、ACL、缓存键、引用 span，不调模型',
    '组件层：召回、排名、路由分开测，看 Recall@K、MRR、nDCG',
    '端到端：答案和引用一起评，无答案要说证据不足',
    '线上监控只有代理信号：零结果、fallback、用户纠正',
    '回归用冻结的 Golden Set v3：问题、gold 证据、gold 答案和来源快照',
    '线上反馈先进候选池：脱敏、去重、补快照、专家标签',
    '复核后进下一版 v4；线上反馈不直接改当前版本，指标才可比',
    'Release Gate：硬约束为零、关键切片不退化、新旧配对比较，任一条不过就不发',
  ],
  at: [4,3,2,1,6,6,7,7,5,5,5,7,8,8,8,8],
}));
