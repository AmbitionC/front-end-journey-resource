import still, { meta as base } from './agent-model-fallback-decision-v3.aj.mjs';

export const meta = {
  name: 'agent-model-fallback-decision-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '① 先查断路器；Open 跳过重试，Half-Open 只探测',
    '② 断路器允许、错误可恢复、提交明确且预算足够才有限重试',
    '③ 备用模型要过能力、地区、数据、安全策略，否则显式失败',
    '④ 输入能适配备用的上下文和 Schema、不丢约束，否则失败或请用户缩小范围',
    '⑤ 这个任务的评测要达到质量底线（绝对值），否则显式失败',
    '⑥ 切换会重复工具调用或外部副作用时，先停下来对账',
    '全部通过才切到备用：记录降级原因和 bundle 版本，给用户可见的降级标识',
    '降级链要短：带 routeHistory，禁止 A、B 互相 fallback',
    '恢复要防抖：Half-Open 探测通过后逐步放量，避免主备来回振荡',
    '断路器按 provider × model × region × operation 拆，一个接口失败不拖垮全部',
  ],
  at: [0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,6,7,7,8,9,10],
}));
