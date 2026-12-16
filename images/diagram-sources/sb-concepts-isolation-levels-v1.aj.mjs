export const meta = {
  name: 'sb-concepts-isolation-levels-v1',
  article: 'project/agent-sandbox/sb-concepts.md',
  alt: '五种隔离档位从轻到重排开：进程级（bubblewrap、macOS Seatbelt）与宿主共享内核，只限制能看到的文件；容器（Docker、runc）用命名空间和 cgroup，仍共享宿主内核；用户态内核（gVisor）在用户空间重新实现一套系统调用，程序碰不到宿主内核的大部分代码；MicroVM（Firecracker、CubeSandbox）每个沙箱一个独立内核，靠硬件虚拟化隔离；WASM 运行时只能调用宿主显式给它的接口。越往右边界越硬，启动和兼容性的代价越高，WASM 是另一条路：边界硬、启动快，但能跑的程序有限。',
};

export default (k) => {
  const s = [];
  const w = 164, gap = 15;
  const cols = [
    ['进程级', 'bubblewrap\nSeatbelt', '限制能看到的\n文件和网络', 'muted'],
    ['容器', 'Docker · runc', '命名空间\n+ cgroup', 'muted'],
    ['用户态内核', 'gVisor', '用户态程序\n代答系统调用', 'info'],
    ['MicroVM', 'Firecracker\nCubeSandbox', '每个沙箱\n一个独立内核', 'accent'],
    ['WASM', 'Wasmtime\nWasmEdge', '只能调宿主\n开放的接口', 'info'],
  ];
  cols.forEach(([title, who, how, tone], i) => {
    const x = 40 + i * (w + gap);
    s.push(k.box({ x, y: 164, w, h: 92, title, sub: who, titleSize: 'body', tone, strong: tone === 'accent' }));
    s.push(k.arrow({ points: [[x + w / 2, 256], [x + w / 2, 276]] }));
    s.push(k.box({ x, y: 276, w, h: 70, title: how, titleSize: 'label', tone }));
  });
  const x2 = 40 + 2 * (w + gap) - gap / 2;
  s.push(k.frame({ x: 32, y: 124, w: x2 - 32, h: 270, label: '与宿主共享内核', labelPos: 'bottom' }));
  s.push(k.frame({ x: x2 + 4, y: 124, w: 928 - x2 - 4, h: 270, label: '程序碰不到宿主内核（或只碰一小部分）', labelPos: 'bottom' }));
  s.push(k.text({ x: 40 + w + gap + w / 2, y: 152, text: 'mini 沙箱在这一档', size: 'note', tone: 'accent', anchor: 'middle' }));
  s.push(k.arrow({ points: [[48, 440], [700, 440]], label: '越往右边界越硬，启动和兼容性代价越高', labelAt: [374, 428] }));
  s.push(k.text({ x: 920, y: 446, text: 'WASM：另一条路', size: 'label', tone: 'muted', anchor: 'end' }));
  s.push(k.note({ x: 40, y: 470, w: 880, lead: '分水岭：', text: '是否和宿主共享一个内核；共享的方案，内核一个漏洞就可能让笼子整体失效' }));
  return k.figure({
    h: 550,
    title: '五种隔离档位：分水岭在是否共享宿主内核',
    subtitle: '从轻到重排列；代表项目只是举例',
    body: s.join(''),
  });
};
