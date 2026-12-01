import still, { meta as base } from './agent-metrics-five-layers-v2.aj.mjs';

export const meta = {
  name: 'agent-metrics-five-layers-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '1 业务结果：为什么要跑它，看一次解决率、转人工率；变差先查任务构成是否变了',
    '2 任务质量：做对了没有，看意图解决、事实有证据；变差先看失败切片',
    '3 可靠性：是否稳定完成，看 Run 完成率、工具失败率、超时率；先定位依赖',
    '4 延迟：用户等多久，看 p50 / p95 / p99 和首个可见输出；进 Trace 瀑布查',
    '5 成本：付出了多少，看每成功任务成本；拆 token、重试和外部工具',
    '发布门禁要多个条件同时满足，不加权成一个分数',
    '成本看单位合格结果：总成本 ÷ 合格成功数，分母为 0 时告警',
  ],
  at: [0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,6,7],
}));
