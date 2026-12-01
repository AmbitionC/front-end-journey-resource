export const meta = {
  name: 'imbalanced-classification-dataflow-v1',
  article: 'knowledge/data/analysis/imbalanced-classification-evaluation.md',
  alt: '不平衡分类从标签到验收的五步：先定义标签、实体与时间切分，只在训练集拟合预处理和模型，在验证集比较方案和选阈值并可以反复，冻结方案后在测试集独立验收，通过后上线监控；测试集结果不能回流去调参，改了方案要重新定验收协议',
};
export default (k) => k.figure({
  h: 620,
  title: '训练拟合、验证选择、测试验收，三件事分开',
  subtitle: '按 ① → ⑤ 阅读；验证集可以反复用，测试集只看一次',
  body: [
    k.box({ x: 40, y: 140, w: 260, h: 82, title: '① 定标签与切分', sub: '按实体、按时间切', tone: 'muted' }),
    k.box({ x: 350, y: 140, w: 260, h: 82, title: '② 训练集', sub: '拟合预处理和模型', tone: 'info' }),
    k.box({ x: 660, y: 140, w: 260, h: 82, title: '③ 验证集', sub: '比较方案、选阈值', tone: 'info' }),
    k.arrow({ points: [[300, 181], [350, 181]] }),
    k.arrow({ points: [[610, 181], [660, 181]] }),
    k.arrow({ points: [[720, 222], [720, 270], [540, 270], [540, 222]], tone: 'ok', dashed: true, label: '可以反复选', labelAt: [630, 260] }),
    k.arrow({ points: [[860, 222], [860, 330]] }),
    k.box({ x: 660, y: 330, w: 260, h: 82, title: '④ 冻结方案', sub: '特征、模型、阈值都定死', tone: 'accent' }),
    k.box({ x: 350, y: 330, w: 260, h: 82, title: '⑤ 测试集独立验收', tone: 'accent' }),
    k.box({ x: 40, y: 330, w: 260, h: 82, title: '上线并监控', tone: 'ok' }),
    k.arrow({ points: [[660, 371], [610, 371]] }),
    k.arrow({ points: [[350, 371], [300, 371]] }),
    k.arrow({ points: [[420, 330], [420, 222]], tone: 'bad', dashed: true, label: '✗ 不能回流调参', labelAt: [408, 290], labelAnchor: 'end' }),
    k.box({ x: 40, y: 446, w: 880, h: 64, title: '防泄漏', sub: '标准化、缺失值、特征选择只在训练折内拟合；同一用户、相邻窗口、近重复样本不能跨集合', tone: 'warn' }),
    k.note({ x: 40, y: 536, w: 880, h: 52, lead: '看了测试结果再改方案：', text: '那份测试集就不再独立，要重新定义验收协议。' }),
  ].join(''),
});
