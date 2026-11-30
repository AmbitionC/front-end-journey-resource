export const meta = {
  name: 'agent-online-eval-sampling-monitoring-loop-v2',
  article: 'knowledge/llm/production/agent-online-eval.md',
  alt: 'Agent 在线评估闭环。生产 Run 先过隐私边界：密钥和令牌永不进入评估，个人信息按 schema 脱敏，抽样器只看最小化的事件摘要。三种采样合并去重并保留入选原因：随机采样记录概率、用来估总体；风险采样提高高权限写工具、敏感数据等的概率，擅长发现严重问题；触发采样由点踩、人工接管、高成本、超时、评分器分歧触发。自动评估先跑确定性检查（schema、后置状态、权限、引用、成本），模型评分器给分、置信度和理由；低置信、高风险和分歧进人工按 rubric 评审。产出三类信号分开报：加权总体估计、风险发现率、触发处置量，并监控输入、行为、结果三种漂移。命中跨租户、数据外泄、未授权写这类规则直接开事故。反馈集经去重、脱敏、许可确认后只进离线测试集，不直接回流生产',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 170, h: 220, title: '生产 Run', sub: '隐私边界先行\n密钥永不进入\n个人信息脱敏\n只给事件摘要', titleSize: 'body', tone: 'muted' }));
  const smp = [['随机采样', '记概率，估总体'], ['风险采样', '高权限 · 敏感数据'], ['触发采样', '点踩 · 接管 · 超时']];
  smp.forEach(([t, sub], i) => {
    const y = 120 + i * 80;
    s.push(k.box({ x: 250, y, w: 190, h: 60, title: t, sub, titleSize: 'label', tone: 'info' }));
    s.push(k.arrow({ points: [[210, y + 30], [250, y + 30]] }));
  });
  s.push(`<path d="M 440 150 H 460 M 440 230 H 460 M 440 310 H 460 M 460 150 V 310" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  s.push(k.arrow({ points: [[460, 230], [490, 230]] }));
  s.push(k.box({ x: 490, y: 120, w: 200, h: 100, title: '自动评估', sub: '确定性检查优先\n评分 + 置信 + 理由', titleSize: 'label', tone: 'accent' }));
  s.push(k.box({ x: 490, y: 240, w: 200, h: 100, title: '人工评审', sub: '低置信 · 高风险 · 分歧\n按 rubric 打标', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[590, 220], [590, 240]] }));
  s.push(k.box({ x: 730, y: 120, w: 190, h: 100, title: '质量信号', sub: '三类数分开报\n盯三种漂移', titleSize: 'label', tone: 'ok' }));
  s.push(k.box({ x: 730, y: 240, w: 190, h: 100, title: '反馈集', sub: '只进离线测试集\n不直接回流生产', titleSize: 'label', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[690, 170], [730, 170]] }));
  s.push(k.arrow({ points: [[690, 290], [730, 290]] }));

  s.push(k.box({ x: 40, y: 370, w: 880, h: 56, title: '命中跨租户、数据外泄、未授权写：直接开事故，不等周报', titleSize: 'label', tone: 'bad', strong: true }));

  return k.figure({
    h: 550,
    title: 'Agent 在线评估：从生产里抽样，评完只进离线集',
    subtitle: '离线集比版本稳定，但看不到真实用户分布和长尾工具',
    body: s.join('') + k.note({ x: 40, y: 450, w: 880, h: 64, lead: '只评点踩会失真：', text: '样本偏向不满意的用户；报总体质量要用带权重的随机样本，并附上样本量和不确定性。' }),
  });
};
