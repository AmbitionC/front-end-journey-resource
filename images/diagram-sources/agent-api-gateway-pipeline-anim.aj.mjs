import still, { meta as base } from './agent-api-gateway-pipeline-v3.aj.mjs';

export const meta = {
  name: 'agent-api-gateway-pipeline-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '客户端请求进入 Agent Gateway：固定流水线，薄而强、无状态',
    '① 先限制请求大小，拒绝解析歧义',
    '② 认证：签名、受众、有效期、防重放',
    '③ 解析 tenant、principal、workload',
    '④ 授权：资源 × 动作 × 主体 × 策略版本',
    '⑤ 配额与成本准入，放在昂贵调用之前',
    '⑥ 路由：从已批准的后端里选满足约束的',
    '⑦ 接续 Trace，只转发允许列表里的头',
    '执行平面：模型后端、工具、任务服务；长任务回 202 和 jobId',
    '⑧ 响应出口检查 Schema、内容、敏感数据和流式边界，再回客户端',
    '路由决策可追溯：routeId、policyVersion、modelBundle、reason',
    '过载先拒新活：429 / 503 带 Retry-After，不在 Gateway 里无限排队',
  ],
  at: [1,1,1,2,3,4,5,6,7,8,9,9,9,9,9,9,9,10,10,10,11,12],
}));
