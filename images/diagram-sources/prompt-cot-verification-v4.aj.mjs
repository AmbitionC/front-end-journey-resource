export const meta = {
  name: 'prompt-cot-verification-v4',
  article: 'knowledge/llm/prompt/prompt-cot.md',
  alt: '可验证的推理流程：复杂问题先按难度决定推理预算，简单任务跳过推理；再分解问题或生成多个候选答案；关键结论要配可验证的证据，如规则编号、计算结果、工具结果 ID 或测试；检查器用规则、代码、第二个模型或人工核对硬约束，通过才返回 status、answer、evidence_ids；不通过就带着具体错误重新求解。生产系统要的是可核验的结论和证据，而不是模型暴露的完整思维过程',
};

export default (k) => {
  const s = [];
  const W = 160, G = 20, Y = 112, H = 196;
  const cols = [
    ['复杂问题', '简单分类、抽取\n直接跳过推理', 'muted'],
    ['推理预算', '按难度路由 effort\n限制候选数\n和最大输出', 'info'],
    ['候选答案', '分解子问题\n或多条路径\n再按答案聚合', 'info'],
    ['可验证证据', '规则编号\n计算结果\n工具结果 ID\n测试', 'accent'],
    ['检查器', '规则 · 代码\n第二个模型\n人工', 'warn'],
  ];
  cols.forEach(([t, sub, tone], i) => {
    const x = 40 + i * (W + G);
    s.push(k.box({ x, y: Y, w: W, h: H, title: t, sub, titleSize: 'body', tone }));
    if (i < 4) s.push(k.arrow({ points: [[x + W, Y + H / 2], [x + W + G, Y + H / 2]] }));
  });
  // pass branch
  s.push(k.arrow({ points: [[820, Y + H], [820, 352]], tone: 'ok', label: '通过', labelAt: [836, 336], labelAnchor: 'start' }));
  s.push(k.box({ x: 600, y: 352, w: 320, h: 96, title: '最终答案', sub: 'status · answer\nevidence_ids · open_questions', titleSize: 'body', tone: 'ok', strong: true }));
  // fail loop
  s.push(k.arrow({ points: [[760, Y + H], [760, 338], [480, 338], [480, 384], [400, 384]], tone: 'bad', dashed: true }));
  s.push(k.text({ x: 620, y: 328, text: '不通过：带着具体错误', size: 'note', anchor: 'middle', tone: 'bad' }));
  s.push(k.box({ x: 220, y: 352, w: 180, h: 64, title: '重新求解', titleSize: 'label', tone: 'bad' }));
  s.push(k.arrow({ points: [[310, 352], [310, Y + H]], tone: 'bad', dashed: true }));
  s.push(k.text({ x: 40, y: 446, text: '应用再核对 evidence_ids 是否真实存在，不盲信模型文字', size: 'note', tone: 'muted' }));

  return k.figure({
    h: 560,
    title: 'CoT 落地：要的是可核验的结论，不是更长的思考',
    subtitle: '推理更久意味着更贵，不保证更准；关键结论都要能被检查器核对',
    body: s.join('') + k.note({ x: 40, y: 476, w: 880, h: 52, lead: '不依赖完整思维链：', text: '模型展示的推理不一定是它真正的依据；只看结论和证据能不能被验证。' }),
  });
};
