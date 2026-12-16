export const meta = {
  name: 'sb-seccomp-filter-flow-v1',
  article: 'project/agent-sandbox/sb-seccomp.md',
  alt: 'seccomp 过滤器的判定流程：先读 CPU 架构，不是预期架构就杀掉进程；再读系统调用号，在 x86_64 上调用号带 x32 标志位的返回 EPERM；然后逐条比对黑名单，命中返回 EPERM；clone3 返回 ENOSYS 让 C 库退回老的 clone；clone 读第一个参数，带任何新建命名空间标志的返回 EPERM，否则放行；都没命中就放行。',
};

export default (k) => {
  const s = [];
  const lx = 40, lw = 470, rx = 600, rw = 320, h = 56, gap = 22;
  const rows = [
    ['① 架构是 x86_64 / aarch64 吗？', '不是：杀掉进程', 'bad'],
    ['② 调用号带 x32 标志位吗？（仅 x86_64）', '是：返回 EPERM', 'warn'],
    ['③ 在 42 项黑名单里吗？', '是：返回 EPERM', 'warn'],
    ['④ 是 clone3 吗？', '是：返回 ENOSYS，C 库改用 clone', 'warn'],
    ['⑤ 是 clone 且带新建命名空间标志吗？', '是：返回 EPERM', 'warn'],
  ];
  rows.forEach(([q, a, tone], i) => {
    const y = 130 + i * (h + gap);
    s.push(k.box({ x: lx, y, w: lw, h, title: q, titleSize: 'body', tone: 'muted' }));
    s.push(k.arrow({ points: [[lx + lw, y + h / 2], [rx, y + h / 2]], tone, label: i === 0 ? '否' : '是', labelAt: [(lx + lw + rx) / 2, y + h / 2 - 8] }));
    s.push(k.box({ x: rx, y, w: rw, h, title: a, titleSize: 'label', tone }));
    const ny = 130 + (i + 1) * (h + gap);
    s.push(k.arrow({ points: [[lx + lw / 2, y + h], [lx + lw / 2, ny]], label: i === 0 ? '是' : '否', labelAt: [lx + lw / 2 + 12, y + h + 15], labelAnchor: 'start' }));
  });
  const fy = 130 + rows.length * (h + gap);
  s.push(k.box({ x: lx, y: fy, w: lw, h, title: '放行', titleSize: 'body', tone: 'ok', strong: true }));
  s.push(k.note({ x: 40, y: fy + h + 24, w: 880, lead: '为什么返回 EPERM 而不是杀：', text: '程序能看到「没有权限」并给出可读的报错，Agent 也能据此换做法' }));
  return k.figure({
    h: fy + h + 100,
    title: 'seccomp 过滤器：每次系统调用前的五道判定',
    subtitle: '一段跑在内核里的经典 BPF 小程序，x86_64 上编译出来 94 条指令',
    body: s.join(''),
  });
};
