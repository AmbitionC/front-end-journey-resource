export const meta = {
  name: 'agent-history-timeline-v3',
  article: 'knowledge/llm/agent/agent-history.md',
  alt: '智能体发展时间线，分两行。第一行：1950 年图灵测试把「机器能思考吗」变成可检验的行为；1956 年达特茅斯会议让人工智能成为研究议程；1966 到 1972 年 Shakey 第一次把感知、规划和行动接成闭环；1970 到 80 年代专家系统用 IF…THEN 规则做推理，可解释但难维护。1990 到 2010 年代软件 Agent 与多智能体持续发展。第二行：2016 年 AlphaGo 用搜索加强化学习从反馈中改进策略；2017 年 Transformer 提供通用语言与上下文基础，但它本身不是智能体；2022 年 ReAct 让推理与外部行动交错；2023 年以来 LLM Agent 加上工具、记忆、权限和评测，从 Demo 走向工程系统。智能体的骨架一直没变：观察、建状态、规划、行动、再观察；变的是决策核心',
};

export default (k) => {
  const s = [];
  const W = 190, H = 112, XS = [40, 270, 500, 730];
  const row = (y, items) => items.forEach(([year, title, sub, tone, strong], i) => {
    s.push(k.text({ x: XS[i], y: y - 12, text: year, size: 'label', tone: 'accent', weight: 600 }));
    s.push(k.box({ x: XS[i], y, w: W, h: H, title, sub, titleSize: 'label', tone, strong }));
    if (i < 3) s.push(k.arrow({ points: [[XS[i] + W, y + H / 2], [XS[i + 1], y + H / 2]] }));
  });
  row(150, [
    ['1950', '图灵测试', '把「能思考吗」\n变成可检验的行为', 'default'],
    ['1956', '达特茅斯会议', '人工智能\n成为研究议程', 'default'],
    ['1966–1972', 'Shakey 机器人', '感知、规划、行动\n第一次接成闭环', 'accent'],
    ['1970s–1980s', '专家系统', 'IF…THEN 规则\n可解释但难维护', 'warn'],
  ]);
  s.push(k.arrow({ points: [[825, 262], [825, 304], [135, 304], [135, 380]] }));
  s.push(k.text({ x: 480, y: 296, text: '1990s–2010s：软件 Agent、多智能体与机器人持续发展', size: 'label', tone: 'muted', anchor: 'middle' }));
  row(380, [
    ['2016', 'AlphaGo', '搜索 + 强化学习\n从反馈中改进策略', 'info'],
    ['2017', 'Transformer', '通用语言与上下文\n本身不是智能体', 'info'],
    ['2022', 'ReAct', '推理与外部行动\n交错进行', 'accent'],
    ['2023 至今', 'LLM Agent', '工具、记忆、权限\n从 Demo 到工程', 'ok', true],
  ]);

  return k.figure({
    h: 620,
    title: '智能体七十年：骨架没变，决策核心换了',
    subtitle: '从手写规则到在交互中学习，再到用通用语言模型做决策',
    body: s.join('') + k.note({ x: 40, y: 528, w: 880, h: 52, lead: '一直没变的骨架：', text: '观察 → 建立状态 → 规划 → 行动 → 再观察。' }),
  });
};
