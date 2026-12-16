export const meta = {
  name: 'sb-backends-three-drivers-v1',
  article: 'project/agent-sandbox/sb-backends.md',
  alt: '统一驱动接口下面接三个后端：手写的 mini 在本机直接用命名空间和 seccomp 隔离；OpenSandbox 驱动通过 HTTP 调 OpenSandbox 服务，服务为每个沙箱起一个 Docker 容器，注入执行守护，禁网时再起一个出站代理边车，快照是 docker commit，只存文件；Cube 驱动用 E2B 的 SDK 调 CubeSandbox 的兼容接口，CubeMaster 调度到 Cubelet，每个沙箱是一台 KVM 小虚拟机，有自己的内核，快照连内存一起存。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 250, y: 112, w: 460, h: 48, title: 'Agent · 基准台 · 逃逸用例', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[480, 160], [480, 186]] }));
  s.push(k.box({ x: 170, y: 190, w: 620, h: 60, title: '统一驱动接口', sub: 'create · exec · 读写文件 · fork · close · 隔离报告', tone: 'accent', strong: true }));
  const cols = [
    { x: 40, title: 'mini（手写）', tone: 'info',
      steps: [['本机进程', '无服务'], ['命名空间 + seccomp', '共享宿主内核'], ['分叉：不支持', '']] },
    { x: 340, title: 'OpenSandbox（阿里）', tone: 'accent',
      steps: [['HTTP → OpenSandbox 服务', 'Python SDK'], ['Docker 容器 + 执行守护', '禁网时加出站边车'], ['快照 = docker commit', '只存文件，不存内存']] },
    { x: 640, title: 'CubeSandbox（腾讯）', tone: 'warn',
      steps: [['E2B SDK → 兼容接口', 'CubeMaster 调度'], ['KVM 小虚拟机', '每台自己的内核'], ['快照连内存一起存', '一次调用就分出一台']] },
  ];
  cols.forEach((c) => {
    const cx = c.x + 140;
    s.push(k.arrow({ points: [[cx, 250], [cx, 286]], tone: c.tone === 'accent' ? 'accent' : 'line' }));
    s.push(k.box({ x: c.x, y: 290, w: 280, h: 44, title: c.title, titleSize: 'body', tone: c.tone, strong: true }));
    c.steps.forEach(([t, sub], i) => {
      const y = 350 + i * 78;
      s.push(k.box({ x: c.x + 10, y, w: 260, h: sub ? 62 : 46, title: t, sub: sub || undefined, titleSize: 'label', tone: 'muted' }));
      if (i < c.steps.length - 1) s.push(k.arrow({ points: [[cx, y + (sub ? 62 : 46)], [cx, y + 76]] }));
    });
  });
  s.push(k.note({ x: 40, y: 600, w: 880, lead: '换后端只换驱动名：', text: '上层代码一行不动，同一套测试、逃逸用例和基准在三个后端上跑' }));
  return k.figure({
    h: 680,
    title: '一个接口，三种隔离',
    subtitle: '从手写的命名空间，到容器，再到每个沙箱一台虚拟机',
    body: s.join(''),
  });
};
