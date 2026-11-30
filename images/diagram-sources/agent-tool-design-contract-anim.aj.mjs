import still, { meta as base } from './agent-tool-design-contract-v2.aj.mjs';

export const meta = {
  name: 'agent-tool-design-contract-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '模型只是发起调用',
    '第一道门 Schema：类型、必填、枚举、范围，不合格直接 REJECT',
    '第二道门授权：看可信会话的身份，无权就 DENY',
    '第三道门执行预算：超时、限流、幂等键',
    '三道门都过了才真正执行副作用',
    '结果分四种：成功、部分成功、可重试错误、终止错误，都带结构化输出和 trace id',
    '契约测试要覆盖拒绝、拒权、超时、重试、部分成功每条路径',
    'Schema 不授予权限：授权要在读取敏感对象和副作用之前',
  ],
  at: [1,2,2,3,3,4,4,5,5,2,2,3,3,6,6,6,6,6,6,6,6,6,7,8],
}));
