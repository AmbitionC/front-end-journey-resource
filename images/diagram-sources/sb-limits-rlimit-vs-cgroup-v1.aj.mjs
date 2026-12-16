export const meta = {
  name: 'sb-limits-rlimit-vs-cgroup-v1',
  article: 'project/agent-sandbox/sb-limits.md',
  alt: 'rlimit 和 cgroup 的管辖范围对比：左边 rlimit 贴在每个进程身上，每个进程各自有内存、CPU 时间、文件大小、打开文件数的上限，进程数上限按用户计数，而且宿主 root 启动的进程会被豁免；右边 cgroup 把沙箱里所有进程装进一个组，组的总进程数和总内存有上限，不管是谁启动的都算。mini 沙箱两套都用：cgroup 能写时管总量，rlimit 始终兜底单进程。',
};

export default (k) => {
  const s = [];
  // 左：rlimit
  s.push(k.panel({ x: 40, y: 120, w: 420, h: 300, label: 'rlimit：每个进程身上各一份' }));
  [0, 1, 2].forEach((i) => {
    s.push(k.box({ x: 60 + i * 132, y: 160, w: 120, h: 132, title: `进程 ${i + 1}`, sub: '内存 512MB\nCPU 60 秒\n单文件 64MB\n句柄 256', titleSize: 'body', tone: 'muted' }));
  });
  s.push(k.box({ x: 60, y: 312, w: 384, h: 88, title: '进程数上限按「用户」计数', sub: '宿主 root 或带特定能力的进程：内核直接豁免', titleSize: 'body', tone: 'warn' }));
  // 右：cgroup
  s.push(k.panel({ x: 500, y: 120, w: 420, h: 300, label: 'cgroup：一组进程共用一份总额度', tone: 'accent' }));
  s.push(k.frame({ x: 520, y: 156, w: 380, h: 144, label: '沙箱里的所有进程（含线程）', labelPos: 'bottom' }));
  [['1 号', 540], ['执行守护', 630], ['shell', 720], ['命令…', 810]].forEach(([t, x]) => {
    s.push(k.box({ x, y: 172, w: 80, h: 76, title: t, titleSize: 'label', tone: 'muted' }));
  });
  s.push(k.box({ x: 520, y: 312, w: 380, h: 88, title: '总进程数 ≤ 66 · 总内存 ≤ 512MB', sub: '按组计数，不看是谁启动的', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.note({ x: 40, y: 444, w: 880, lead: 'mini 两套都用：', text: 'cgroup 能写时管总量；rlimit 始终兜底单个进程，普通用户启动时它的进程数上限也有效' }));
  return k.figure({
    h: 530,
    title: 'rlimit 管每个进程，cgroup 管一整组',
    subtitle: '数值是 mini 沙箱的默认配置',
    body: s.join(''),
  });
};
