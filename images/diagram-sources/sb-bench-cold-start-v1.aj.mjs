export const meta = {
  name: 'sb-bench-cold-start-v1',
  article: 'project/agent-sandbox/sb-bench.md',
  alt: '三个后端在 GitHub 的 2 核 7GB Linux 机器上几次运行的冷启动 P50 范围：手写的 mini 78 到 104 毫秒，CubeSandbox 的 MicroVM 157 到 406 毫秒，OpenSandbox 允许联网时 790 毫秒，禁网时因为要多起一个出站代理边车，2070 到 2331 毫秒。',
};

export default (k) => {
  const s = [];
  s.push(k.barChart({
    x: 110, y: 150, w: 740, h: 330, max: 2500,
    bars: [
      { label: 'mini（命名空间）', value: 90, valueLabel: '78～104 ms', tone: 'info' },
      { label: 'Cube（MicroVM）', value: 280, valueLabel: '157～406 ms', tone: 'accent' },
      { label: 'OpenSandbox 允许联网', value: 790, valueLabel: '790 ms', tone: 'warn' },
      { label: 'OpenSandbox 禁网', value: 2200, valueLabel: '2070～2331 ms', tone: 'warn' },
    ],
  }));
  s.push(k.text({ x: 110, y: 134, text: '冷启动 P50，毫秒（从调用 create 到可以执行命令）', size: 'label', tone: 'muted' }));
  s.push(k.note({ x: 40, y: 540, w: 880, lead: '禁网多出的 1.5 秒：', text: '每个沙箱旁边多起一个出站代理边车并配网络规则；虚拟机反而比容器快' }));
  return k.figure({
    h: 620,
    title: '冷启动：虚拟机不一定比容器慢',
    subtitle: 'GitHub Actions 的 2 核 7GB Linux 机器，每次连续建 10～20 个，标的是几次运行的 P50 范围',
    body: s.join(''),
  });
};
