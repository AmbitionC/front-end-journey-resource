export const meta = {
  name: 'recommendation-profile-graph-recall-pipelines-v2',
  article: 'knowledge/data/storage/recommendation-profile-graph-recall.md',
  alt: '推荐系统里画像和关系图的分工。共享的事件流包括浏览、明确偏好和交互，带时间和来源，分别构建关系图和画像视图。关系图包含用户、物品、类别，边带时间和来源，用于候选生成，沿关系找物品，输出物品 ID 和召回来源。画像视图有 asOf 截止时间，提供两样东西：查询条件，即硬约束和过滤，不产出物品；排序特征，比如近期偏好，只给排序用。候选和查询条件一起进入资格检查与去重，再进入排序和重排展示，排序特征也在这里使用。从画像到关系图的虚线依赖只在图由画像派生时才存在。下方三点：画像要把明确要求、行为事实、模型推断分开存，可信度不同；asOf 只用截止时刻前的信息，防止未来数据泄漏；候选召回、排序质量和运行可靠性分开评估',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 216, w: 200, h: 112, title: '共享事件', sub: '浏览 · 明确偏好\n交互\n带时间和来源', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[240, 272], [260, 272], [260, 172], [280, 172]] }));
  s.push(k.arrow({ points: [[260, 272], [260, 372], [280, 372]] }));
  s.push(k.box({ x: 280, y: 130, w: 200, h: 84, title: '关系图', sub: '用户 · 物品 · 类别\n边带时间和来源', titleSize: 'label', tone: 'accent' }));
  s.push(k.box({ x: 280, y: 330, w: 200, h: 84, title: '画像视图', sub: 'asOf 截止时间\n按来源分类存', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[380, 330], [380, 214]], dashed: true }));
  s.push(k.text({ x: 392, y: 278, text: '派生时才有', size: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[480, 172], [530, 172]] }));
  s.push(k.arrow({ points: [[480, 352], [505, 352], [505, 272], [530, 272]] }));
  s.push(k.arrow({ points: [[480, 392], [530, 392]] }));
  s.push(k.box({ x: 530, y: 130, w: 190, h: 84, title: '候选生成', sub: '沿关系找物品\n输出 ID + 来源', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.box({ x: 530, y: 230, w: 190, h: 84, title: '查询条件', sub: '硬约束 · 过滤\n不产出物品', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 530, y: 350, w: 190, h: 84, title: '排序特征', sub: '近期偏好等\n只给排序用', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[720, 172], [750, 172]] }));
  s.push(k.arrow({ points: [[720, 272], [750, 272]] }));
  s.push(k.arrow({ points: [[720, 392], [750, 392]] }));
  s.push(k.box({ x: 750, y: 130, w: 170, h: 184, title: '资格检查去重', sub: '候选按条件过滤\n多路重复的合并\n保留召回来源', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[835, 314], [835, 350]] }));
  s.push(k.box({ x: 750, y: 350, w: 170, h: 84, title: '排序与展示', sub: '用特征打分\n再重排展示', titleSize: 'label', tone: 'ok', strong: true }));
  [['画像分三类存', '明确要求 · 行为事实 · 模型推断\n可信度不同', 'muted'], ['asOf 截止时间', '只用截止时刻前的信息\n防止未来数据泄漏', 'muted'], ['分开评估', '候选召回 · 排序质量\n运行可靠性各看各的', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 470, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 690,
    title: '推荐：画像和关系图各管什么',
    subtitle: '只有候选生成输出物品，画像给的是条件和特征',
    body: s.join('') + k.note({ x: 40, y: 584, w: 880, h: 64, lead: '别混淆：', text: '用了画像和图，不等于有两路召回，先画清每个输出去哪。' }),
  });
};
