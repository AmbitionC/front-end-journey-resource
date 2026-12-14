export const meta = {
  name: 'fb-overview-architecture-v1',
  article: 'project/forkbox/fb-overview.md',
  alt: 'ForkBox 架构分四层：最上面是调用方 Agent，通过 Python SDK、MCP 工具或 REST 接口接入；第二层是自己做的 ForkBox 控制面，包含分叉树、能力票据、自适应预热池、生命周期与计量四个模块；第三层是统一驱动接口，下面挂三个后端：手写的 mini 沙箱、阿里 OpenSandbox、腾讯 CubeSandbox，旁边的基准台用同一套脚本测三个后端；最下面是沙箱内的数据面：执行守护、出站代理、审计日志。基座负责隔离和启动，ForkBox 负责分叉、授权、调度和度量。',
};

export default (k) => {
  const s = [];
  // 接入层
  s.push(k.box({ x: 40, y: 116, w: 220, h: 60, title: '调用方 Agent', sub: 'Harness 或任意 MCP 客户端', titleSize: 'body', tone: 'muted', strong: true }));
  s.push(k.arrow({ points: [[260, 146], [296, 146]] }));
  s.push(k.box({ x: 296, y: 116, w: 624, h: 60, title: '接入：Python SDK · MCP 工具 · E2B 风格 REST 接口', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[608, 176], [608, 214]] }));

  // 控制面
  s.push(k.panel({ x: 40, y: 214, w: 880, h: 156, label: 'ForkBox 控制面（自己做）', tone: 'accent' }));
  const cp = [
    ['分叉树', '快照 · 分叉 · 打分\n剪枝 · 回滚'],
    ['能力票据', '按任务授权域名、\n凭证、时长、目录'],
    ['自适应预热池', '按到达速率预测\n按成本回收'],
    ['生命周期与计量', '创建 · 暂停 · 恢复\n超时回收 · 用量'],
  ];
  cp.forEach(([t, sub], i) => s.push(k.box({ x: 56 + i * 216, y: 254, w: 200, h: 100, title: t, sub, titleSize: 'body', tone: 'accent' })));
  s.push(k.arrow({ points: [[372, 370], [372, 404]] }));

  // 驱动层
  s.push(k.panel({ x: 40, y: 404, w: 664, h: 140, label: 'SandboxDriver 统一驱动接口' }));
  s.push(k.box({ x: 56, y: 444, w: 200, h: 84, title: 'mini（手写）', sub: '命名空间 + cgroups\n+ seccomp', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: 272, y: 444, w: 200, h: 84, title: 'OpenSandbox', sub: '阿里 · Docker / Kata\n/ Firecracker', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 488, y: 444, w: 200, h: 84, title: 'CubeSandbox', sub: '腾讯 · KVM MicroVM\nCubeCoW 快照', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 728, y: 404, w: 192, h: 140, title: '基准台', sub: '冷启动 P50 / P99\n并发 · 密度\n分叉耗时\n逃逸用例', titleSize: 'body', tone: 'accent' }));
  s.push(k.arrow({ points: [[728, 486], [704, 486]] }));
  s.push(k.arrow({ points: [[372, 544], [372, 578]] }));

  // 数据面
  s.push(k.panel({ x: 40, y: 578, w: 880, h: 124, label: '沙箱内（数据面）' }));
  s.push(k.box({ x: 56, y: 618, w: 272, h: 68, title: '执行守护', sub: '命令 · 文件 · 流式输出', titleSize: 'body', tone: 'muted' }));
  s.push(k.box({ x: 344, y: 618, w: 272, h: 68, title: '出站代理', sub: '按票据放行，凭证不进沙箱', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: 632, y: 618, w: 272, h: 68, title: '审计日志', sub: '每次放行和拦截都留记录', titleSize: 'body', tone: 'muted' }));

  s.push(k.note({ x: 40, y: 722, w: 880, lead: '分工：', text: '基座负责隔离和启动；ForkBox 负责分叉、授权、调度和度量' }));
  return k.figure({
    h: 800,
    title: 'ForkBox：在两个开源基座之上做一层沙箱控制面',
    subtitle: '绿色是自己写的部分，蓝色是接入的开源基座',
    body: s.join(''),
  });
};
