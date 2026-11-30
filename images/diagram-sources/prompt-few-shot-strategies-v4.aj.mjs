export const meta = {
  name: 'prompt-few-shot-strategies-v4',
  article: 'knowledge/llm/prompt/prompt-few-shot.md',
  alt: '三种提示方式的对比。Zero-Shot：指令加当前输入直接给模型，Prompt 短、好维护，也是 Few-Shot 的基线。固定 Few-Shot：每次都把同一组示例和当前输入拼进 Prompt，示例同时传递任务边界、标签拼写和输出格式。动态 Few-Shot：先为当前输入计算检索表示，从同任务、同版本的示例库召回候选，按相似度、类别覆盖、多样性和质量重排，去重并控制 Token 预算后，用固定模板拼进 Prompt，并记录选中了哪些示例。示例必须正确、格式一致，且不能泄漏测试集答案',
};

export default (k) => {
  const s = [];
  const lane = (y, h, label, tone) => s.push(k.panel({ x: 40, y, w: 880, h, label, tone }));
  const B = (x, y, w, t, tone = 'default', h = 52) => s.push(k.box({ x, y, w, h, title: t, titleSize: 'label', tone }));
  const A = (x1, x2, y, tone) => s.push(k.arrow({ points: [[x1, y], [x2, y]], tone }));

  lane(112, 104, '① Zero-Shot：也是 Few-Shot 的基线', 'muted');
  B(60, 152, 300, '指令 + 当前输入');
  A(360, 760, 178, 'muted');
  s.push(k.text({ x: 560, y: 170, text: 'Prompt 短、好维护，适合边界清晰的任务', size: 'note', anchor: 'middle', tone: 'muted' }));
  B(760, 152, 140, '模型', 'muted');

  lane(228, 104, '② 固定 Few-Shot：每次同一组示例', 'info');
  B(60, 268, 180, '一组固定示例', 'info');
  s.push(k.text({ x: 260, y: 300, text: '+', size: 'heading', anchor: 'middle', tone: 'muted' }));
  B(280, 268, 160, '当前输入');
  A(440, 520, 294, 'info');
  B(520, 268, 180, '拼成 Prompt', 'info');
  A(700, 760, 294, 'info');
  B(760, 268, 140, '模型', 'info');

  lane(344, 180, '③ 动态 Few-Shot：按当前输入挑示例', 'accent');
  B(60, 384, 130, '当前输入');
  A(190, 214, 410, 'accent');
  B(214, 384, 130, '召回候选', 'accent');
  A(344, 368, 410, 'accent');
  B(368, 384, 200, '重排：相似 · 覆盖\n多样 · 质量', 'accent', 52);
  A(568, 592, 410, 'accent');
  B(592, 384, 144, '去重 + 预算', 'accent');
  A(736, 760, 410, 'accent');
  B(760, 384, 140, '模型', 'accent');
  s.push(k.arrow({ points: [[279, 470], [279, 436]], tone: 'accent' }));
  B(214, 470, 130, '示例库', 'muted', 44);
  s.push(k.text({ x: 360, y: 498, text: '同任务、同版本', size: 'note', tone: 'muted' }));
  s.push(k.text({ x: 760, y: 498, text: '记录选中了哪些示例', size: 'note', tone: 'muted' }));

  return k.figure({
    h: 620,
    title: 'Few-Shot：示例怎么来，决定它能帮多少',
    subtitle: '先用 Zero-Shot 做基线；只取向量 Top-K 容易挑到几条几乎一样的示例',
    body: s.join('') + k.note({ x: 40, y: 544, w: 880, h: 52, lead: '示例比数量重要：', text: '必须正确、格式一致，覆盖容易混淆的类别，且绝不能泄漏测试集答案。' }),
  });
};
