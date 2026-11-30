export const meta = {
  name: 'secrets-config-environment-boundaries-v2',
  article: 'knowledge/backend/ops/secrets-config.md',
  alt: '配置和密钥分开管理。配置放在 Git 里，比如服务地址、开关、超时，可以审查和回滚；密钥放在独立的密钥库，应用用工作负载身份换取短期凭证去读，按最小权限授权，每次访问有审计。应用运行时把两者合并。开发、预发、生产三个环境各是一道权限边界：密钥各自独立，生产密钥只有生产工作负载能读。轮换是有状态的双密钥窗口：新旧密钥并存，全部切到新的，再吊销旧的。密钥不能放进镜像、构建参数、日志或前端包',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 288, h: 112, title: '配置（进 Git）', sub: '服务地址 · 开关 · 超时\n可审查、可回滚\n不含任何密钥', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 336, y: 130, w: 288, h: 112, title: '应用运行时', sub: '启动时合并两者\n密钥只在内存里\n不写盘、不打日志', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.box({ x: 632, y: 130, w: 288, h: 112, title: '密钥库', sub: '工作负载身份换短期凭证\n按最小权限授权\n每次读取都有审计', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[328, 186], [336, 186]] }));
  s.push(k.arrow({ points: [[632, 186], [624, 186]] }));
  s.push(k.panel({ x: 40, y: 272, w: 880, h: 140, label: '每个环境是一道权限边界' }));
  [['开发', '假数据、测试密钥\n泄露影响小', 'muted'], ['预发', '独立密钥\n不和生产共用', 'info'], ['生产', '只有生产工作负载\n能读生产密钥', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 56 + i * 288, y: 314, w: 272, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 2 })));
  s.push(k.box({ x: 40, y: 442, w: 430, h: 84, title: '轮换：双密钥窗口', sub: '新旧密钥并存 → 全部切到新的\n→ 再吊销旧的', titleSize: 'label', tone: 'ok' }));
  s.push(k.box({ x: 490, y: 442, w: 430, h: 84, title: '不能出现密钥的地方', sub: '镜像 · 构建参数 · 日志\n前端包 · Git 历史', titleSize: 'label', tone: 'warn' }));

  return k.figure({
    h: 660,
    title: '配置与密钥：分开存放，按环境隔离',
    subtitle: '配置可以公开审查，密钥只给需要它的工作负载',
    body: s.join('') + k.note({ x: 40, y: 556, w: 880, h: 64, lead: '判断标准：', text: '泄露后需要轮换的就是密钥，不能进 Git。' }),
  });
};
