export const meta = {
  name: 'vite-testing-build-test-pipeline-v2',
  article: 'knowledge/frontend/engineering/vite-testing.md',
  alt: 'Vite 的两条路径和测试分层。开发时浏览器用原生 ES modules 按请求取模块，Vite 按需转换源码，依赖预构建减少请求，配合 HMR；生产构建则打包、拆分代码、压缩并输出带 hash 的产物。两条路径共享 vite.config 和插件，但行为不同，所以开发能跑不代表生产能跑。测试分四层，越往上越接近真实、越慢：单元测试验证纯函数、reducer 和边界；组件测试验证 DOM、交互和可访问语义；浏览器模式在真实浏览器里执行；E2E 对构建产物跑真实流程。CI 至少跑类型检查和 lint、单元和组件测试、vite build，再对产物用 preview 或静态服务器做冒烟测试。覆盖率只说明代码执行过，不证明断言有效',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 300, h: 96, title: '开发：vite dev', sub: '原生 ESM 按请求转换\n依赖预构建 · HMR', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 40, y: 236, w: 300, h: 96, title: '生产：vite build', sub: '打包 · 拆分 · 压缩\n带 hash 的产物', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: 40, y: 352, w: 300, h: 60, title: '共享 vite.config 和插件', titleSize: 'label', tone: 'muted' }));

  const layers = [['E2E', '对构建产物跑真实流程', 'ok'], ['浏览器模式', '真实浏览器里执行', 'info'], ['组件测试', 'DOM · 交互 · 可访问语义', 'muted'], ['单元测试', '纯函数 · reducer · 边界', 'muted']];
  layers.forEach(([t, sub, tone], i) => s.push(k.box({ x: 420 + i * 30, y: 120 + i * 74, w: 500 - i * 60, h: 62, title: t, sub, titleSize: 'label', tone })));
  s.push(k.text({ x: 400, y: 136, text: '越真实', size: 'label', anchor: 'end', tone: 'muted' }));
  s.push(k.text({ x: 400, y: 412, text: '越快', size: 'label', anchor: 'end', tone: 'muted' }));
  s.push(k.arrow({ points: [[388, 390], [388, 150]], tone: 'muted' }));
  s.push(k.arrow({ points: [[340, 284], [420, 160]], tone: 'ok', dashed: true }));

  return k.figure({
    h: 540,
    title: 'Vite 测试：开发和生产是两条路，测试分层覆盖',
    subtitle: '开发能跑不代表构建产物能跑，E2E 要对着 build 的结果测',
    body: s.join('') + k.note({ x: 40, y: 444, w: 880, h: 64, lead: 'CI 最少一套：', text: '类型检查 → 单元和组件测试 → vite build → 对产物冒烟。' }),
  });
};
