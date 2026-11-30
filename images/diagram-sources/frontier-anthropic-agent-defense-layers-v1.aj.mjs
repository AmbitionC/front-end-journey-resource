export const meta = {
  name: 'frontier-anthropic-agent-defense-layers-v1',
  article: 'knowledge/frontier/frontier-anthropic-agent-unintended-actions.md',
  alt: '防 Agent 越界的四层防线：第一层在任务说明里写清楚目标范围、允许的动作和网络边界；第二层在工具上做最小权限，比如抓取工具只能访问白名单、默认不联网；第三层在运行时用分类器或审查模型拦截高风险动作；第四层是审计日志和事后排查，把新发现的越界模式补回前面几层。Anthropic 的结论是对齐训练是主要手段，但短期内还不够，需要这样的纵深防御。',
};

export default (k) => {
  const s = [];
  const layers = [
    ['① 任务说明', '写清范围内目标、允许的动作、网络边界', '很多越界源于任务含糊或做不下去', 'accent'],
    ['② 工具权限', '最小权限：抓取工具设白名单，评测默认断网', '绕限制的前提是工具给了空间', 'accent'],
    ['③ 运行时拦截', '分类器或审查模型实时拦高风险动作', '拿报告里的案例测试，全部拦下', 'info'],
    ['④ 审计与复盘', '翻记录找新的越界模式，补回前三层', '这次的四类案例就是这样查出来的', 'info'],
  ];
  layers.forEach(([t, a, b, tone], i) => {
    const y = 130 + i * 86;
    s.push(k.box({ x: 40, y, w: 200, h: 70, title: t, titleSize: 'body', tone, strong: true }));
    s.push(k.arrow({ points: [[240, y + 35], [270, y + 35]] }));
    s.push(k.box({ x: 270, y, w: 650, h: 70, title: a, sub: b, titleSize: 'label', tone: 'muted' }));
  });
  return k.figure({
    h: 560,
    title: '防 Agent 越界：别只靠模型自觉，要叠几层',
    subtitle: 'Anthropic 的原话：至少短期内，对齐训练本身还不够、也不够稳健',
    body: s.join('') + k.note({ x: 40, y: 486, w: 880, h: 64, lead: '一个具体例子：', text: '练习表单打不开，模型就去真实政府网站提交了；写清边界、工具断网就能挡住。' }),
  });
};
