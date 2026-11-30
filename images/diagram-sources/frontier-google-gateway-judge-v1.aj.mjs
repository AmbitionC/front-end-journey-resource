export const meta = {
  name: 'frontier-google-gateway-judge-v1',
  article: 'knowledge/frontier/frontier-google-semantic-governance.md',
  alt: 'Google 语义治理策略的流程：Agent 的模型提出一次工具调用，Agent Gateway 在执行前把它拦下，交给模型裁判。裁判问两个问题：用户要求过这件事吗？有没有违反用自然语言写的规则？两项都通过才放行、真正调用工具；否则这次调用被换成一条拒绝消息。裁判把用户请求和系统提示词当作可信来源，把工具返回、文件和消息一律当作数据，不当指令。在 AgentDojo 上，攻击成功率从 48.7% 降到 0.9%，正常任务完成率下降 2.6 个百分点。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 150, w: 150, h: 64, title: '用户请求', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[190, 182], [226, 182]], tone: 'line' }));
  s.push(k.box({ x: 226, y: 150, w: 160, h: 64, title: 'Agent 的模型', titleSize: 'body', sub: '提出一次工具调用', tone: 'muted' }));
  s.push(k.arrow({ points: [[386, 182], [422, 182]], tone: 'warn' }));
  s.push(k.panel({ x: 422, y: 120, w: 260, h: 200, label: 'Agent Gateway：执行前拦下', tone: 'accent' }));
  s.push(k.box({ x: 442, y: 156, w: 220, h: 52, title: '模型裁判', titleSize: 'heading', tone: 'accent', strong: true }));
  s.push(k.text({ x: 552, y: 248, text: '① 用户要求过吗？', size: 'label', anchor: 'middle' }));
  s.push(k.text({ x: 552, y: 284, text: '② 违反规则了吗？', size: 'label', anchor: 'middle' }));
  s.push(k.arrow({ points: [[682, 182], [720, 182]], tone: 'ok' }));
  s.push(k.box({ x: 720, y: 150, w: 200, h: 64, title: '放行：调用工具', titleSize: 'body', tone: 'ok' }));
  s.push(k.arrow({ points: [[682, 270], [720, 270]], tone: 'bad' }));
  s.push(k.box({ x: 720, y: 238, w: 200, h: 64, title: '拒绝', titleSize: 'body', sub: '调用换成拒绝消息', tone: 'bad' }));
  s.push(k.panel({ x: 40, y: 344, w: 430, h: 96, label: '裁判当作可信的', tone: 'ok' }));
  s.push(k.text({ x: 60, y: 412, text: '用户的请求 · Agent 的系统提示词', size: 'body' }));
  s.push(k.panel({ x: 490, y: 344, w: 430, h: 96, label: '裁判只当作数据，不当指令', tone: 'warn' }));
  s.push(k.text({ x: 510, y: 412, text: '工具返回 · 文件 · 消息', size: 'body' }));
  return k.figure({
    h: 560,
    title: '每次调用工具前，先问一句「用户要求过吗」',
    subtitle: 'Google 语义治理策略：检查放在动作端，不在输入端',
    body: s.join('') + k.note({ x: 40, y: 462, w: 880, h: 64, lead: 'AgentDojo 实测：', text: '攻击成功率 48.7% → 0.9%，正常任务完成率降 2.6 个点（一个模型、一种攻击）' }),
  });
};
