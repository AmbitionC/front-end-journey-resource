import still, { meta as base } from './observability-signals-correlate-alert-v3.aj.mjs';

export const meta = {
  name: 'observability-signals-correlate-alert-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '一个用户请求进来',
    'Trace：记下请求经过的每一段 span 和耗时',
    '结构化日志：记录具体事件和上下文字段',
    'RED 指标：请求数、错误数、耗时，按服务聚合',
    '指标圈定时段；留存的追踪和日志才按 trace_id 关联',
    '从指标定义 SLI，再定 SLO 目标',
    '按错误预算的燃烧速率告警，而不是一有错误就报',
    '告警后在同服务、同时段的留存 trace 中定位具体请求',
  ],
  at: [1,2,2,2,3,4,2,3,4,5,6,7,7,8,8,0],
}));
