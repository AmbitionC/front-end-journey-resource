import still, { meta as base } from './llm-cost-levers-v3.aj.mjs';

export const meta = {
  name: 'llm-cost-levers-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '1 模型路由：小模型先分档，收益是各档请求量 × 单价差；风险是错误降级',
    '2 语义缓存：过校准阈值、版本有效且逐项授权才命中；风险是误命中、陈旧和跨租户泄漏',
    '3 Prompt 压缩：去冗余、结构化指令；风险是丢掉约束或证据',
    '4 上下文裁剪：长会话用滑动窗口加摘要；风险是遗忘早期约束',
    '5 Batch API：只给可延迟的离线任务；完成更晚，要做失败恢复',
    '先监控再优化：建每请求成本基线，每个策略配开关可回滚，算净节省',
  ],
  at: [0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6],
}));
