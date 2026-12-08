export const meta = {
  name: 'frontier-google-social-reasoning-setup-v1',
  article: 'knowledge/frontier/frontier-google-social-reasoning.md',
  alt: 'Google 的测试框架分三步。第一步，先用多个 AI 角色模拟一段社交经历，其中一个角色带着事先设定好的真实动机，比如对用户是有好感还是只是朋友。第二步，模拟出来的用户去找 AI 助手倾诉，只讲自己看到的那一面，可能还带着偏见。第三步，助手只根据用户的讲述猜对方的动机，再和事先设定的答案比对。对照组是旁观者：直接看到整段经历的模型，准确率明显更高。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 140, w: 260, h: 80, title: '① 模拟一段经历', titleSize: 'heading', sub: '对方的真实动机事先定好', tone: 'info', strong: true }));
  s.push(k.box({ x: 350, y: 140, w: 260, h: 80, title: '② 用户来倾诉', titleSize: 'heading', sub: '只讲自己那一面，可能带偏见', tone: 'warn', strong: true }));
  s.push(k.box({ x: 660, y: 140, w: 260, h: 80, title: '③ 助手猜动机', titleSize: 'heading', sub: '和事先定好的答案比对', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[300, 180], [350, 180]] }));
  s.push(k.arrow({ points: [[610, 180], [660, 180]] }));

  s.push(k.panel({ x: 40, y: 260, w: 420, h: 150, label: '旁观者：直接看整段经历', tone: 'ok' }));
  s.push(k.text({ x: 64, y: 322, text: '最强的模型几乎全对', size: 'body' }));
  s.push(k.text({ x: 64, y: 360, text: '像监控录像，看得见每个细节', size: 'body', tone: 'sec' }));
  s.push(k.panel({ x: 500, y: 260, w: 420, h: 150, label: '助手：只听用户转述', tone: 'bad' }));
  s.push(k.text({ x: 524, y: 322, text: '12 个模型准确率都明显下降', size: 'body' }));
  s.push(k.text({ x: 524, y: 360, text: '像只听一方当事人讲吵架经过', size: 'body', tone: 'sec' }));

  return k.figure({
    h: 560,
    title: '只听一面之词，AI 还看得清别人吗',
    subtitle: 'Google 先定好「标准答案」，再让 AI 隔着用户去猜',
    body: s.join('') + k.note({ x: 40, y: 440, w: 880, h: 64, lead: '巧妙之处：', text: '日常人际关系本来没有标准答案，模拟时先把动机定好，就能判对错了。' }),
  });
};
