export const meta = {
  name: 'data-labeling-consensus-audit-flow-v3',
  article: 'knowledge/data/pipeline/data-labeling.md',
  alt: '数据标注的一致性和审计流程。先写标注规范，包括定义和正反例，并做版本管理；标注员经过培训，用黄金集考核后上岗；每条样本由两人独立标注，互相看不到结果；再做一致性检查，用 Kappa 等指标衡量。一致的结果也经质量门后入库，并记录来源和规范版本；有分歧的交给裁决人，裁决后入库。分歧多说明规范不清，要回头修改规范。贯穿全程的还有：质量抽样，把黄金题混进任务持续监控准确率；预标注，模型先标、人只改错，要防止标注员被锚定；隐私审计，包括脱敏、授权和来源可追溯',
};

export default (k) => {
  const s = [];
  const st = [['标注规范', '定义 + 正反例\n带版本号', 'info'], ['培训考核', '黄金集测一遍\n达标再上岗', 'muted'], ['双人独立标注', '互相看不到\n对方的结果', 'accent'], ['一致性检查', 'Kappa 等指标\n衡量一致程度', 'warn']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 130, w: 208, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 172], [x + 224, 172]] }));
  });
  s.push(k.arrow({ points: [[860, 214], [860, 270]], tone: 'ok' }));
  s.push(k.text({ x: 872, y: 246, text: '一致', size: 'label', tone: 'ok' }));
  s.push(k.arrow({ points: [[760, 214], [760, 238], [592, 238], [592, 270]], tone: 'warn' }));
  s.push(k.text({ x: 640, y: 230, text: '分歧', size: 'label', tone: 'warn' }));
  s.push(k.box({ x: 488, y: 270, w: 208, h: 84, title: '裁决人', sub: '按规范判定\n记录理由', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[696, 312], [712, 312]] }));
  s.push(k.box({ x: 712, y: 270, w: 208, h: 84, title: '通过质量门入库', sub: '记录来源\n和规范版本', titleSize: 'label', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[488, 312], [144, 312], [144, 214]], dashed: true }));
  s.push(k.text({ x: 160, y: 340, text: '分歧多：检查规范、数据与标注员', size: 'label', tone: 'muted' }));
  [['质量抽样', '黄金题混进任务\n持续看准确率', 'info'], ['预标注', '模型先标，人只改错\n小心被模型锚定', 'accent'], ['隐私审计', '脱敏 · 授权\n来源可追溯', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 390, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 610,
    title: '数据标注：规范、双人标注、分歧裁决',
    subtitle: '标签质量决定模型上限',
    body: s.join('') + k.note({ x: 40, y: 504, w: 880, h: 64, lead: '要点：', text: '一致性低先怀疑规范，而不是先怪标注员。' }),
  });
};
