export const meta = {
  name: 'claude-sdk-messages-tools-v4',
  article: 'knowledge/llm/dev/claude-sdk.md',
  alt: 'Claude Messages API 的工具调用闭环。TypeScript 服务发送 Messages 请求，Claude API 返回由多个内容块组成的 content，并带 stop_reason。服务按 stop_reason 分支：end_turn 时把 text 块组成最终回答；max_tokens 表示被截断，要续写或报错；tool_use 时取出 tool_use 块，先做参数校验和权限检查，再执行工具，然后保留这次 assistant 的完整内容块，在下一条 user 消息里按 tool_use_id 返回 tool_result，继续请求。不要假设 content[0] 一定是文本',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 152, w: 150, h: 112, title: 'TypeScript\n服务', sub: '密钥在服务端', titleSize: 'body', tone: 'accent' }));
  s.push(k.arrow({ points: [[190, 208], [226, 208]] }));
  s.push(k.box({ x: 226, y: 152, w: 140, h: 112, title: 'Messages API', sub: '返回 content\n+ stop_reason', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[366, 208], [396, 208]] }));
  s.push(k.panel({ x: 396, y: 112, w: 180, h: 192, label: '按 stop_reason 分支', tone: 'info' }));
  [['end_turn', 'ok'], ['max_tokens', 'warn'], ['tool_use', 'accent']].forEach(([t, tone], i) => s.push(k.box({ x: 410, y: 150 + i * 50, w: 152, h: 40, title: t, titleSize: 'label', tone })));
  s.push(k.arrow({ points: [[562, 170], [600, 170], [600, 134], [760, 134]], tone: 'ok' }));
  s.push(k.box({ x: 760, y: 112, w: 160, h: 56, title: '最终回答', sub: '拼 text 块', titleSize: 'label', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[562, 220], [760, 220]], tone: 'warn' }));
  s.push(k.box({ x: 760, y: 196, w: 160, h: 48, title: '被截断：续写或报错', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[562, 270], [600, 270], [600, 340], [620, 340]], tone: 'accent' }));
  s.push(k.box({ x: 620, y: 304, w: 140, h: 72, title: '参数校验', sub: 'schema + 权限', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[760, 340], [780, 340]], tone: 'accent' }));
  s.push(k.box({ x: 780, y: 304, w: 140, h: 72, title: '执行工具', sub: '在你的应用里', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[850, 376], [850, 416], [296, 416], [296, 264]], tone: 'accent' }));
  s.push(k.text({ x: 573, y: 440, text: '保留 assistant 完整内容块，下一条 user 消息里按 tool_use_id 返回 tool_result', size: 'note', anchor: 'middle', tone: 'accent' }));

  return k.figure({
    h: 560,
    title: 'Claude Messages API：按内容块和 stop_reason 处理',
    subtitle: '只有 tool_use 路径进入参数校验和工具执行；普通 text 块直接组成回答',
    body: s.join('') + k.note({ x: 40, y: 476, w: 880, h: 52, lead: '别假设 content[0] 是文本：', text: '一次响应里可能有多个 text 和 tool_use 块，逐块按类型处理。' }),
  });
};
