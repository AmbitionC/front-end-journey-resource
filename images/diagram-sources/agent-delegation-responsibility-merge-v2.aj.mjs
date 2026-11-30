export const meta = {
  name: 'agent-delegation-responsibility-merge-v2',
  article: 'knowledge/llm/agent/agent-delegation.md',
  alt: '任务委派与结果合并。主 Agent 向每个执行者发一份委派合同：目标、范围（包含与排除）、冻结版本的上下文引用、约束、交付物、所需证据、完成条件和合并键。子任务尽量互斥且合起来覆盖目标，交叉区要写明。委派不扩大权限，发布、付款、删除仍由执行层按当前主体校验。执行者返回结果时带委派 ID、基线版本、结论、证据、假设、风险和未完成项。合并审查是独立阶段：校验合同与版本、去重、检查覆盖率、标出冲突、按来源时效和适用范围仲裁、生成带来源映射的最终结果。不能让最后返回的专家覆盖前面的结果，多数投票也不保证正确。最终责任始终在主 Agent',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 220, h: 130, title: '主 Agent', sub: '解释目标\n承担最终交付责任', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.box({ x: 40, y: 270, w: 220, h: 120, title: '委派合同', sub: '目标 · 范围（含/不含）\n证据 · 完成条件\n合并键', titleSize: 'label', tone: 'info' }));
  [0, 1, 2].forEach((i) => {
    const y = 120 + i * 92;
    s.push(k.box({ x: 320, y, w: 200, h: 76, title: `执行者 ${'ABC'[i]}`, sub: '结论 + 证据 + 假设', titleSize: 'label', tone: 'muted' }));
    s.push(k.arrow({ points: [[260, 330], [290, 330], [290, y + 38], [320, y + 38]] }));
    s.push(k.arrow({ points: [[520, y + 38], [580, y + 38]] }));
  });
  s.push(k.box({ x: 580, y: 120, w: 340, h: 260, title: '合并审查（独立阶段）', sub: '① 校验合同与版本\n② 去重\n③ 检查覆盖率\n④ 标出冲突\n⑤ 按来源、时效仲裁\n⑥ 带来源映射输出', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[750, 380], [750, 404], [150, 404], [150, 390]], tone: 'accent', dashed: true }));
  s.push(k.text({ x: 450, y: 424, text: '结果回到主 Agent，责任不随委派转移', size: 'label', anchor: 'middle', tone: 'accent' }));

  return k.figure({
    h: 560,
    title: '任务委派：分出去的是工作，不是责任',
    subtitle: '并行扇出不等于结果能自动合并',
    body: s.join('') + k.note({ x: 40, y: 452, w: 880, h: 72, lead: '委派不扩大权限：', text: '发布、付款、删除仍按当前主体校验；多数投票也不保证对。' }),
  });
};
