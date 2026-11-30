export const meta = {
  name: 'prompt-examples-selection-retrieval-ranking-v2',
  article: 'knowledge/llm/prompt/prompt-examples-selection.md',
  alt: '动态 Few-Shot 示例选择的六步流水线。示例池里每条示例带稳定 ID、标签、语言、来源、审核状态、敏感级别和 token 估算。第一步资格过滤：审核状态、语言、权限、版本、标签完整性，含敏感数据或错误标签的示例直接拒绝，这是硬规则，不折算成分数。第二步候选检索：用当前请求召回 top-k。第三步重排：综合相关性、示例质量、标签覆盖需要、新旧程度，并扣掉与已选示例的冗余，例如 0.55 相关性加 0.20 质量加 0.15 标签需要加 0.10 新旧减 0.25 冗余，权重不是通用答案。第四步预算装箱：先为指令、用户输入和输出预留，再装示例，不截断单个示例。第五步排序：示例顺序本身会影响模型，要实测波动。第六步记录所选 ID、各项分值、顺序和选择器版本，方便解释和复现。准确性和稳健性是否改善，必须在同一任务上评测',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 150, h: 140, title: '示例池', sub: 'ID · 标签 · 语言\n来源 · 审核状态\n敏感级别 · token', titleSize: 'body', tone: 'muted', strong: true }));
  s.push(k.arrow({ points: [[190, 200], [214, 200]] }));
  const st = [
    ['① 资格过滤', '审核 · 权限 · 版本\n标签完整', 'warn'],
    ['② 候选检索', '用当前请求\n召回 top-k', 'info'],
    ['③ 重排', '相关 · 质量 · 标签\n减去冗余', 'accent'],
  ];
  st.forEach(([t, sub, tone], i) => {
    const x = 214 + i * 176;
    s.push(k.box({ x, y: 130, w: 156, h: 140, title: t, sub, titleSize: 'body', tone, strong: i === 2 }));
    if (i < 2) s.push(k.arrow({ points: [[x + 156, 200], [x + 176, 200]] }));
  });
  s.push(k.arrow({ points: [[292, 270], [292, 300]], tone: 'bad', dashed: true }));
  s.push(k.box({ x: 214, y: 300, w: 156, h: 64, title: '直接拒绝', sub: '敏感 · 错误标签', titleSize: 'label', tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[722, 200], [746, 200]] }));
  s.push(k.box({ x: 746, y: 130, w: 174, h: 140, title: '④ 预算装箱\n⑤ 排序\n⑥ 记录', sub: '先给输出留位\n不截断单个示例', titleSize: 'body', tone: 'ok' }));

  s.push(k.text({ x: 390, y: 312, text: '一个可解释的重排分数（权重只是起点）', size: 'label', tone: 'muted', weight: 600 }));
  s.push(k.box({ x: 390, y: 326, w: 530, h: 56, title: '0.55 相关 + 0.20 质量 + 0.15 标签需要 + 0.10 新旧 − 0.25 冗余', titleSize: 'label', tone: 'accent' }));
  s.push(k.text({ x: 390, y: 410, text: '硬性资格不折算成分数：最相关的敏感示例也要拒绝', size: 'note', tone: 'bad' }));

  return k.figure({
    h: 540,
    title: 'Few-Shot 选例：少而正确、相关、互补',
    subtitle: '示例越多不一定越好；选择、排序、标签平衡和 token 预算都会影响结果',
    body: s.join('') + k.note({ x: 40, y: 446, w: 880, h: 64, lead: '每次都记下来：', text: '所选示例 ID、各项分值、顺序和选择器版本；收益要在同一任务上评测，别凭感觉。' }),
  });
};
