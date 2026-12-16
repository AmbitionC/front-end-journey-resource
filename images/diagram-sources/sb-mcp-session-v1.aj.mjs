export const meta = {
  name: 'sb-mcp-session-v1',
  article: 'project/agent-sandbox/sb-mcp.md',
  alt: '一次 MCP 会话：Agent 客户端把 agent-sandbox mcp 当子进程拉起，先 initialize 握手、发 initialized 通知、tools/list 拿到七个工具；之后调用 sandbox_create，服务建一棵只有根节点的分叉树并在 mini 里建沙箱，返回编号；调用 sandbox_exec 时服务在树的当前节点上执行命令；调用 sandbox_explore 时服务分出几支、并行打分、留下最好的一支作为新的当前节点，编号不变；工具出错时返回 isError 的正常结果，模型看得到。',
};

export default (k) => {
  const s = [];
  const lanes = [['Agent 客户端', 150], ['MCP 服务', 480], ['分叉树 + 沙箱', 800]];
  lanes.forEach(([t, cx]) => {
    s.push(k.box({ x: cx - 100, y: 118, w: 200, h: 44, title: t, titleSize: 'body', tone: t === 'MCP 服务' ? 'accent' : 'muted', strong: t === 'MCP 服务' }));
    s.push(`<path d="M${cx},162 V545" stroke="${k.t.line}" stroke-width="1.2" stroke-dasharray="4 5" fill="none"/>`);
  });
  const X = Object.fromEntries(lanes.map(([t, cx]) => [t, cx]));
  const msg = (from, to, y, label, opts = {}) => {
    const a = X[from], b = X[to];
    const dir = b > a ? 1 : -1;
    s.push(k.arrow({ points: [[a + dir * 4, y], [b - dir * 6, y]], label, labelAt: [(a + b) / 2, y - 10], ...opts }));
  };
  msg('Agent 客户端', 'MCP 服务', 205, 'initialize → initialized → tools/list');
  msg('MCP 服务', 'Agent 客户端', 250, '七个工具和参数说明', { dashed: true });
  msg('Agent 客户端', 'MCP 服务', 305, 'sandbox_create', { tone: 'accent' });
  msg('MCP 服务', '分叉树 + 沙箱', 305, '建只有根节点的树');
  msg('MCP 服务', 'Agent 客户端', 350, 'sandbox_id', { dashed: true });
  msg('Agent 客户端', 'MCP 服务', 405, 'sandbox_exec', { tone: 'accent' });
  msg('MCP 服务', '分叉树 + 沙箱', 405, '在当前节点上执行');
  msg('Agent 客户端', 'MCP 服务', 470, 'sandbox_explore', { tone: 'accent' });
  msg('MCP 服务', '分叉树 + 沙箱', 470, '分叉、打分、留最好的');
  msg('MCP 服务', 'Agent 客户端', 525, '留下哪支 + 树（编号不变）', { dashed: true });
  s.push(k.box({ x: 320, y: 560, w: 320, h: 40, title: '出错：isError 结果，模型看得到', titleSize: 'label', tone: 'warn' }));
  s.push(k.note({ x: 40, y: 630, w: 880, lead: '一个编号对应一棵树：', text: '模型只记一个 sandbox_id，分叉后它自动指向胜出的那一支' }));
  return k.figure({
    h: 710,
    title: 'MCP 服务：Agent 不改代码就能用沙箱',
    subtitle: '标准输入输出上一行一个 JSON-RPC 消息',
    body: s.join(''),
  });
};
