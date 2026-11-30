export const meta = {
  name: 'agent-sandbox-escape-defense-layers-v2',
  article: 'knowledge/llm/production/agent-sandbox-escape.md',
  alt: '沙箱的多层防御。最内层是不可信任务：用户代码、模型生成的命令、下载的依赖、解压文件、浏览器内容和工具返回值。外面依次是：应用策略层（可执行的操作、资源配额、超时）；容器层（最小镜像、固定摘要、非 root、只读根文件系统、去掉能力、不装编译器和包管理器）；内核层（seccomp 系统调用允许列表、AppArmor 或 SELinux，seccomp 不是完整沙箱）；隔离宿主层（gVisor、Kata、微虚拟机或专用节点，不与高价值负载混部）。每层都假设内层可能失守。旁边两道第二防线：网络出口控制（很多攻击不需要内核逃逸，只要能访问云元数据、内部管理接口或任意公网就能偷凭据），以及审计检测（异常系统调用、权限提升、敏感路径、意外子进程、网络扫描、元数据访问），发现后终止并恢复。沙箱不接触长期密钥，由可信网关签发短时窄权限的能力令牌',
};

export default (k) => {
  const s = [];
  const layers = [['隔离宿主', 'gVisor · Kata · 微虚拟机 · 专用节点', 'muted'], ['内核', 'seccomp 允许列表 · AppArmor / SELinux', 'info'], ['容器', '最小镜像 · 非 root · 只读根 · 去能力', 'info'], ['应用策略', '可执行操作 · 配额 · 超时', 'accent']];
  layers.forEach(([t, sub, tone], i) => {
    const pad = i * 26;
    s.push(`<rect x="${40 + pad}" y="${112 + pad}" width="${560 - 2 * pad}" height="${320 - 2 * pad}" rx="10" fill="none" stroke="${k.color(tone)}" stroke-width="1.5"/>`);
    s.push(k.text({ x: 54 + pad, y: 132 + pad, text: `${t}：${sub}`, size: 'label', tone }));
  });
  s.push(k.box({ x: 160, y: 232, w: 320, h: 80, title: '不可信任务', sub: '模型命令 · 依赖 · 解压文件 · 网页内容', titleSize: 'body', tone: 'bad', strong: true }));

  s.push(k.box({ x: 640, y: 112, w: 280, h: 150, title: '网络出口控制', sub: '很多攻击不用逃逸内核：\n能访问云元数据、内部接口\n或任意公网就够了', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.box({ x: 640, y: 282, w: 280, h: 150, title: '审计检测', sub: '异常系统调用 · 提权\n敏感路径 · 意外子进程\n扫描 · 元数据访问\n→ 终止并恢复', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 560,
    title: '沙箱逃逸：每一层都假设里面那层会失守',
    subtitle: '出口控制和审计检测不是装饰，是逃逸之后的第二道防线',
    body: s.join('') + k.note({ x: 40, y: 458, w: 880, h: 64, lead: '沙箱不碰长期密钥：', text: '需要调外部服务时，由可信网关签发短时、窄权限的能力令牌。' }),
  });
};
