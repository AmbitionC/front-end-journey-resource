export const meta = {
  name: 'llm-api-basics-request-lifecycle-v2',
  article: 'knowledge/llm/dev/llm-api-basics.md',
  alt: '一次大模型调用分五层：业务意图只说要做什么，比如总结合同、提取字段，不出现供应商字段；统一请求声明消息、内容部件、工具、输出 Schema 和 token 预算；供应商适配把统一请求映射到具体 API，并处理各家能力差异；模型执行可能生成文本、调用工具、拒绝、被截断，也可能在流中失败；统一响应保留结果、结束原因、usage、请求 ID 和原始供应商元数据。一次逻辑调用的产出不只是文本，还包括可执行的工具调用、用量和可追踪的证据。分层把变化隔离在边缘：业务逻辑不直接读某家 SDK 的字段，换供应商也不改变结构化提取必须过 Schema 校验这样的业务规则',
};

export default (k) => {
  const s = [];
  const L = [
    ['① 业务意图', '总结合同、提取字段，不出现供应商字段', 'muted'],
    ['② 统一请求', '消息、内容部件、工具、输出 Schema、token 预算', 'accent'],
    ['③ 供应商适配', '映射到具体 API，处理各家能力差异', 'info'],
    ['④ 模型执行', '可能出文本、调工具、拒绝、被截断，或在流中失败', 'warn'],
    ['⑤ 统一响应', '结果、结束原因、usage、请求 ID、原始元数据', 'ok'],
  ];
  L.forEach(([t, sub, tone], i) => {
    const y = 124 + i * 64;
    s.push(k.box({ x: 40, y, w: 520, h: 52, title: `${t}：${sub}`, titleSize: 'label', tone, strong: i === 1 || i === 4, align: 'start' }));
    if (i < 4) s.push(k.arrow({ points: [[300, y + 52], [300, y + 64]] }));
  });
  const outs = [
    ['结果', '文本，或过了 Schema 校验的数据', 'ok'],
    ['工具调用', '要执行的动作和参数，执行前再校验', 'warn'],
    ['用量与成本', 'token 数，计费和限流的依据', 'info'],
    ['追踪证据', '请求 ID、模型版本，问题可复现', 'info'],
  ];
  outs.forEach(([t, sub, tone], i) => s.push(k.box({ x: 620, y: 124 + i * 79, w: 300, h: 68, title: t, sub, titleSize: 'body', tone })));
  s.push(`<path d="M 560 406 H 590 M 590 158 V 406" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  [158, 237, 316, 395].forEach((y) => s.push(k.arrow({ points: [[590, y], [620, y]] })));

  s.push(k.box({ x: 40, y: 452, w: 880, h: 64, title: '变化留在边缘：业务层不直接读某家 SDK 的字段', sub: '换供应商只改 ③；“结构化提取必须过 Schema 校验”这类规则写在 ② 和 ⑤', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 630,
    title: '一次 LLM API 调用：五层请求生命周期',
    subtitle: '把调用看成可验证、可观测的生命周期，而不是一个聊天输入框',
    body: s.join('') + k.note({ x: 40, y: 544, w: 880, h: 56, lead: '别只存文本：', text: '结束原因、usage 和请求 ID 丢了，截断、超支和线上问题都没法排查。' }),
  });
};
