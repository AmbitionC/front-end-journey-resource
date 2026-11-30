export const meta = {
  name: 'python-reproducible-report-build-v2',
  article: 'knowledge/data/analysis/python-data-report.md',
  alt: '可复现的数据报告构建。输入都要版本化：数据带版本号或哈希，代码在 Git 提交里，环境由锁文件或容器固定。构建流程依次是：参数，比如日期范围和统计口径；数据检查，行数、空值和口径；分析聚合，用 groupby 和 pivot_table；生成图表和表格，图片转成 Base64 嵌入；模板渲染，用 Jinja2 输出 HTML 或 PDF。CI 从空环境重建报告，比较数据版本和输出哈希；手工报告的问题是复制粘贴数字，改了一处忘了另一处',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 880, h: 140, label: '输入都要版本化' }));
  [['数据', '带版本号\n或内容哈希'], ['代码', '分析脚本和模板\n都在 Git 里'], ['环境', '锁文件或容器\n固定依赖版本']].forEach(([t, sub], i) => s.push(k.box({ x: 56 + i * 288, y: 172, w: 272, h: 84, title: t, sub, titleSize: 'label', tone: 'info' })));
  s.push(k.arrow({ points: [[120, 270], [120, 300]] }));
  const st = [['参数', '日期范围\n统计口径', 'muted'], ['数据检查', '行数 · 空值\n口径对不对', 'warn'], ['分析聚合', 'groupby\npivot_table', 'accent'], ['图表与表格', '图片转 Base64\n嵌进页面', 'info'], ['模板渲染', 'Jinja2\n输出 HTML / PDF', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 300, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 342], [x + 180, 342]] }));
  });
  [['CI 从空环境重建', '比较数据版本和输出哈希\n不一致就说明有隐藏依赖', 'ok'], ['手工报告的问题', '复制粘贴数字\n改了一处忘了另一处', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 420, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 640,
    title: '数据报告：当成构建产物来生成',
    subtitle: '从版本化输入一路跑到 HTML / PDF',
    body: s.join('') + k.note({ x: 40, y: 534, w: 880, h: 64, lead: '标准：', text: '数据、代码、环境都一样，就应该得到一模一样的报告。' }),
  });
};
