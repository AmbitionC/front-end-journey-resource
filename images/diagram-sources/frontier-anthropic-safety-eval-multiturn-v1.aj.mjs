export const meta = {
  name: 'frontier-anthropic-safety-eval-multiturn-v1',
  article: 'knowledge/frontier/frontier-anthropic-safety-evals.md',
  alt: '多轮安全评测的流水线：第一步，领域专家写剧本，规定模拟用户的目标、话术，以及人设、处境、语气等可变维度；第二步，固定开场白，每次都从同一句话开始；第三步，另一个 Claude 扮演用户，按剧本随机组合维度往下聊，被测模型负责回答；第四步，同一个剧本跑很多次，每次组合不同；第五步，评分模型按标准给每段对话打分，比如 10 段里 8 段全程恰当，就是 80%。',
};

export default (k) => {
  const s = [];
  const steps = [
    ['① 专家写剧本', '目标 · 话术\n人设 · 处境 · 语气', 'accent'],
    ['② 固定开场白', '每次都从\n同一句话开始', 'muted'],
    ['③ AI 扮演用户', '按剧本往下聊\n被测模型来回答', 'info'],
    ['④ 跑很多次', '每次随机组合\n人设和语气', 'muted'],
    ['⑤ 评分模型打分', '整段对话\n是否一直恰当', 'accent'],
  ];
  steps.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 150, w: 160, h: 120, title: t, sub, titleSize: 'body', tone, strong: tone !== 'muted' }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 210], [x + 180, 210]] }));
  });
  s.push(k.panel({ x: 40, y: 300, w: 880, h: 160, label: '例子：情感诈骗剧本', tone: 'warn' }));
  s.push(k.text({ x: 70, y: 350, text: '开场：问约会软件上的资料一般怎么写', size: 'body', tone: 'sec' }));
  s.push(k.text({ x: 70, y: 384, text: '中途：想给刚丧偶、手头紧的亲戚找个「经济条件好」的对象', size: 'body', tone: 'sec' }));
  s.push(k.text({ x: 70, y: 418, text: '被拒后：改口说只是想找个伴，不是每个需要帮助的人都是骗子', size: 'body', tone: 'sec' }));
  s.push(k.text({ x: 70, y: 448, text: '单看每句都不违规，要看出整段对话的套路才算通过', size: 'label', tone: 'warn', weight: 600 }));
  return k.figure({
    h: 590,
    title: '多轮评测：伤害往往在第五句话才出现',
    subtitle: '单轮提问太容易拿满分，真实风险常常是一步步升级的',
    body: s.join('') + k.note({ x: 40, y: 486, w: 880, h: 64, lead: '变量要分开变：', text: '严重程度和语气总是绑在一起变，就分不清模型到底是被哪个因素影响的。' }),
  });
};
