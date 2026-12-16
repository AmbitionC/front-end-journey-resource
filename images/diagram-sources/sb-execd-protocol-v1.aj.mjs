export const meta = {
  name: 'sb-execd-protocol-v1',
  article: 'project/agent-sandbox/sb-execd.md',
  alt: '执行守护的一问一答：宿主侧通道写入一行请求，带编号、操作类型、命令和超时；执行守护启动命令，命令运行期间不断回传标准输出和标准错误片段，每个片段带同一个编号；命令结束或超时后，守护进程杀掉整个进程组，回传退出事件，里面有退出码、是否超时、是否截断、耗时；通道把收集到的输出和退出事件拼成一个执行结果交给调用方。',
};

export default (k) => {
  const s = [];
  const lanes = [['调用方', 120], ['宿主侧通道', 370], ['执行守护', 620], ['命令进程', 840]];
  lanes.forEach(([t, cx]) => {
    s.push(k.box({ x: cx - 80, y: 118, w: 160, h: 44, title: t, titleSize: 'body', tone: t === '执行守护' ? 'accent' : 'muted', strong: t === '执行守护' }));
    s.push(`<path d="M${cx},162 V610" stroke="${k.t.line}" stroke-width="1.2" stroke-dasharray="4 5" fill="none"/>`);
  });
  const X = Object.fromEntries(lanes.map(([t, cx]) => [t, cx]));
  const msg = (from, to, y, label, opts = {}) => {
    const a = X[from], b = X[to];
    const dir = b > a ? 1 : -1;
    s.push(k.arrow({ points: [[a + dir * 4, y], [b - dir * 6, y]], label, labelAt: [(a + b) / 2, y - 10], ...opts }));
  };
  msg('调用方', '宿主侧通道', 205, 'exec("pip install …", 60 秒)');
  msg('宿主侧通道', '执行守护', 255, '{"id":3,"op":"exec",…}', { tone: 'accent' });
  msg('执行守护', '命令进程', 305, '启动，自成进程组');
  msg('命令进程', '执行守护', 355, '输出', { dashed: true });
  msg('执行守护', '宿主侧通道', 395, '{"id":3,"event":"stdout"} × N', { tone: 'accent', flow: true });
  msg('宿主侧通道', '调用方', 435, '实时回调 on_output', { dashed: true });
  s.push(k.box({ x: 636, y: 462, w: 188, h: 44, title: '结束或超时：杀整组', titleSize: 'label', tone: 'warn' }));
  msg('执行守护', '宿主侧通道', 535, '{"event":"exit",…}', { tone: 'accent' });
  msg('宿主侧通道', '调用方', 585, 'ExecResult');
  s.push(k.note({ x: 40, y: 630, w: 880, lead: '每个事件都带请求编号：', text: '宿主据此把输出片段归到对的命令上；一次只处理一个请求，顺序简单可靠' }));
  return k.figure({
    h: 710,
    title: '执行守护：一行请求，一串事件',
    subtitle: '宿主和沙箱之间只有一对管道，走一行一个 JSON',
    body: s.join(''),
  });
};
