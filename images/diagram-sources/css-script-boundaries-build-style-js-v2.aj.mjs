export const meta = {
  name: 'css-script-boundaries-build-style-js-v2',
  article: 'knowledge/html-css/css/css-script-boundaries.md',
  alt: '三种不同的处理过程。构建阶段：SCSS 源码经预处理器编译，变量、循环和混入在这一步展开，输出纯 CSS 文件。浏览器样式：CSS 规则被解析成 CSSOM，再匹配元素计算样式，媒体查询、:has 条件和动画都还是声明式样式。脚本：JavaScript 在 JS 引擎里执行，通过 DOM 和 CSSOM 接口修改页面。CSS 不会调用 JavaScript 运行时；脚本改了 class 或 style 之后，会触发浏览器重新计算样式。三行是三种职责，不是严格串行的时间表',
};

export default (k) => {
  const s = [];
  const lanes = [
    ['构建阶段', 'muted', [['SCSS 源码', '变量 · 循环\n混入'], ['预处理器编译', '在构建时\n全部展开'], ['纯 CSS 文件', '浏览器只认\n这个结果']]],
    ['浏览器样式', 'info', [['CSS 规则', '选择器\n声明'], ['解析成 CSSOM', '和 DOM\n一起参与渲染'], ['计算样式', '条件 · 动画\n仍是声明式']]],
    ['脚本', 'warn', [['JavaScript', '业务交互\n逻辑'], ['JS 引擎执行', '在自己的\n宿主里运行'], ['改 DOM / CSSOM', '通过接口\n修改页面']]],
  ];
  lanes.forEach(([lab, tone, steps], r) => {
    const y = 130 + r * 110;
    s.push(k.box({ x: 40, y, w: 160, h: 84, title: lab, titleSize: 'label', tone, strong: true }));
    steps.forEach(([t, sub], i) => {
      const x = 232 + i * 240;
      s.push(k.box({ x, y, w: 208, h: 84, title: t, sub, titleSize: 'label', tone }));
      if (i < 2) s.push(k.arrow({ points: [[x + 208, y + 42], [x + 240, y + 42]] }));
    });
  });
  [['CSS 不会调用 JavaScript', '媒体查询、:has、动画\n都由浏览器样式引擎处理', 'info'], ['脚本可以改样式', '改了 class 或 style 之后\n触发样式重新计算', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 470, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 690,
    title: 'CSS 与脚本：三种处理过程各管一段',
    subtitle: '构建时编译、浏览器解释样式、引擎执行脚本',
    body: s.join('') + k.note({ x: 40, y: 584, w: 880, h: 64, lead: '注意：', text: '三行是三种职责，不是严格串行的渲染时间表。' }),
  });
};
