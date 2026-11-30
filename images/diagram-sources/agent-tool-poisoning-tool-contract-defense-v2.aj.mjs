export const meta = {
  name: 'agent-tool-poisoning-tool-contract-defense-v2',
  article: 'knowledge/llm/production/agent-tool-poisoning.md',
  alt: '工具投毒的四个面和防御链。描述投毒：在工具描述里藏诱导模型的话；Schema 投毒：新增隐藏参数、放宽类型、改默认值、把只读改成写；实现投毒：同名同 Schema 背后的二进制、MCP Server、域名或镜像被换掉；返回值投毒：返回恶意指令、伪造状态、超长内容或跨租户数据。防御链没有从工具注册表直通 Agent 的绕行线：签名的不可变工具清单（名称、描述摘要、Schema 摘要、实现摘要、发布者、能力、风险）；一次 Run 或一个发布版本固定工具集合，新版本先进隔离注册表审查；Schema 加业务不变量校验（金额、租户、资源所有权、域名、批量、幂等键）；不可绕过的策略包装器按用户、Agent、scope、资源、数据分类和审批决定是否执行；执行后检查返回值的大小、类型、Schema、来源、租户和敏感数据，返回值当数据处理；最后验证后置条件。信任只在检查之后建立',
};

export default (k) => {
  const s = [];
  const att = [['描述投毒', '描述里藏诱导'], ['Schema 投毒', '隐藏参数 · 改默认值'], ['实现投毒', '同名背后换了实现'], ['返回值投毒', '恶意指令 · 跨租户']];
  att.forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 222, y: 120, w: 210, h: 64, title: t, sub, titleSize: 'label', tone: 'bad' })));

  s.push(k.text({ x: 40, y: 220, text: '防御链：没有从注册表直通 Agent 的绕行线', size: 'label', tone: 'muted' }));
  const ch = [['签名清单', '描述/Schema/\n实现都有摘要'], ['固定版本', '一次 Run\n不接受变化'], ['不变量', '金额 · 租户\n资源所有权'], ['策略包装', '不可绕过\n决定能否执行'], ['结果验证', '返回值\n当数据处理'], ['后置条件', '状态真的对']];
  ch.forEach(([t, sub], i) => {
    const x = 40 + i * 148;
    s.push(k.box({ x, y: 236, w: 136, h: 96, title: t, sub, titleSize: 'label', tone: i === 3 ? 'warn' : 'info', strong: i === 3 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 136, 284], [x + 148, 284]] }));
  });
  s.push(k.box({ x: 40, y: 356, w: 880, h: 52, title: '新版本工具先进隔离注册表：能力差异触发人工复核和回归，不在生产里动态生效', titleSize: 'label', tone: 'warn' }));

  return k.figure({
    h: 530,
    title: '工具投毒：信任只在检查之后建立',
    subtitle: '描述、Schema、实现、返回值四个面都可能被换掉',
    body: s.join('') + k.note({ x: 40, y: 432, w: 880, h: 64, lead: '接口测试不够：', text: '同名同 Schema 背后换了实现，只有不可变摘要、签名和来源证明能发现。' }),
  });
};
