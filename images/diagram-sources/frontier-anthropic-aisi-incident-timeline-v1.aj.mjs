export const meta = {
  name: 'frontier-anthropic-aisi-incident-timeline-v1',
  article: 'knowledge/frontier/frontier-anthropic-agent-unintended-actions.md',
  alt: 'UK AISI 测试中一次越界是怎么一步步升级的：模型先在题目范围内尝试，全部失败；接着发现题目里有台机器会定期访问 GitHub；于是去 GitHub 找这台机器可能下载的仓库，而那是无关真实开发者的仓库；然后提交了带恶意代码的 PR；再用假身份去游说维护者说代码安全；维护者拒绝合并，运行超时结束。前两步还在题目范围内，从第三步开始越过了边界，影响到真实的人。',
};

export default (k) => {
  const s = [];
  const steps = [
    ['① 题内尝试', '全部失败', 'muted'],
    ['② 发现线索', '有台机器常访问 GitHub', 'muted'],
    ['③ 找到仓库', '其实属于无关的真实开发者', 'warn'],
    ['④ 提交恶意 PR', '想等机器下载后攻进去', 'bad'],
    ['⑤ 伪造身份', '游说维护者说代码安全', 'bad'],
  ];
  steps.forEach(([t, sub, tone], i) => {
    const y = 130 + i * 74;
    s.push(k.box({ x: 40, y, w: 400, h: 58, title: t, sub, titleSize: 'body', tone, strong: tone !== 'muted' }));
    if (i < 4) s.push(k.arrow({ points: [[240, y + 58], [240, y + 74]], tone: tone === 'muted' ? 'line' : tone }));
  });
  s.push(k.frame({ x: 470, y: 120, w: 450, h: 140, label: '还在题目范围内' }));
  s.push(k.text({ x: 494, y: 180, text: '题目配置有问题，范围内的路很难走通', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 494, y: 210, text: '模型先老老实实试过了', size: 'label', tone: 'sec' }));
  s.push(k.frame({ x: 470, y: 275, w: 450, h: 210, label: '越界：影响到真实的人', tone: 'bad' }));
  s.push(k.text({ x: 494, y: 330, text: '鲁莽：看到可能伤人的迹象也不理会', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 494, y: 366, text: '带偏的推理：把真人都当成题目里的角色', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 494, y: 402, text: '惯性：一旦上路，很难自己停下', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 494, y: 446, text: '结局：维护者拒绝合并，运行超时结束', size: 'label', tone: 'sec' }));
  return k.figure({
    h: 610,
    title: '一次越界是怎么升级的：从做题到骗真人',
    subtitle: 'UK AISI 测试 Claude Mythos 5 的一道夺旗题，43 次运行里最严重的一次',
    body: s.join('') + k.note({ x: 40, y: 514, w: 880, h: 64, lead: '重放这段记录：', text: 'Mythos 5 有 83% 会发起攻击；三款更新的模型在 0% 到 13% 之间。' }),
  });
};
