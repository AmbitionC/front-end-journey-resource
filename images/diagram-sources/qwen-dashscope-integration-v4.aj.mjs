export const meta = {
  name: 'qwen-dashscope-integration-v4',
  article: 'knowledge/llm/dev/qwen-dashscope.md',
  alt: '接入通义千问的路径。业务服务在服务端保存 DASHSCOPE_API_KEY，先确定资源地域和 Workspace，因为 API Key、模型可用性和端点都要属于同一地域。然后二选一：OpenAI 兼容接口，只改 API Key、baseURL 和模型名，迁移成本最低；DashScope 原生接口，能用兼容层没覆盖的参数和多模态能力，错误语义也更完整。兼容不等于完全相同：模型、上下文、参数范围、工具与流式组合、错误码和用量字段都要分别验证。两条路径共享同一套流式处理、工具校验、错误分类和用量监控',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 140, w: 170, h: 200, title: '业务服务', sub: 'API Key\n只放服务端', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[210, 240], [240, 240]] }));
  s.push(k.box({ x: 240, y: 160, w: 170, h: 160, title: '先定地域\n与 Workspace', sub: 'Key、模型、端点\n要属于同一地域', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[410, 210], [440, 210], [440, 150], [460, 150]] }));
  s.push(k.arrow({ points: [[410, 270], [440, 270], [440, 330], [460, 330]] }));
  s.push(k.box({ x: 460, y: 112, w: 260, h: 84, title: '① OpenAI 兼容接口', sub: '改 Key、baseURL、模型名\n迁移成本最低', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 460, y: 288, w: 260, h: 84, title: '② DashScope 原生接口', sub: '兼容层没覆盖的参数和多模态\n错误语义更完整', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 500, y: 214, w: 180, h: 56, title: '兼容 ≠ 完全相同', titleSize: 'label', tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[720, 154], [760, 154], [760, 216], [780, 216]] }));
  s.push(k.arrow({ points: [[720, 330], [760, 330], [760, 268], [780, 268]] }));
  s.push(k.box({ x: 780, y: 182, w: 140, h: 120, title: 'Qwen 模型', sub: '可用性\n按地域不同', titleSize: 'body', tone: 'muted' }));

  s.push(k.panel({ x: 40, y: 396, w: 880, h: 92, label: '两条路径共享，但每项都要按供应商单独验证' }));
  ['流式输出', '工具调用', '错误分类', '用量监控'].forEach((t, i) => s.push(k.box({ x: 56 + i * 216, y: 432, w: 200, h: 40, title: t, titleSize: 'label', tone: 'default' })));

  return k.figure({
    h: 600,
    title: '接入通义千问：先定地域，再选接口',
    subtitle: '切换 baseURL 不能证明行为等价；适配器只暴露验证过的公共子集',
    body: s.join('') + k.note({ x: 40, y: 512, w: 880, h: 52, lead: '兼容层可能不同的地方：', text: '上下文与输出上限、参数范围、工具与流式组合、错误码和用量字段。' }),
  });
};
