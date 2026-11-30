export const meta = {
  name: 'agent-supply-chain-provenance-map-v2',
  article: 'knowledge/llm/production/agent-supply-chain.md',
  alt: 'Agent 供应链从制品清单开始：代码和容器、软件依赖、Prompt 与策略配置、模型版本与路由、工具和 MCP 描述与 Server、检索索引与嵌入模型、评估 Harness 与评分器。每个制品带摘要（标识内容）、签名（把摘要和签名者绑定）和 provenance（何时何地由什么流程和输入构建）。新制品先进隔离区，按消费者预先配置的信任期望核对源码仓库、构建器、签名者、模型供应商、MCP 发布者和允许能力，再查漏洞、许可证、Schema 和能力差异、跑评估，生成批准记录后晋级到可信 Registry。生产只从可信 Registry 按摘要拉取，不用浮动 tag 或模型别名。运行时持续验证摘要、签名和工作负载身份，工具注册变化、模型路由变化、未知下载和新域名触发告警。出事时用 SBOM 和 provenance 查受影响版本，撤销制品、轮换凭证、回滚',
};

export default (k) => {
  const s = [];
  const arts = ['代码 · 容器 · 依赖', 'Prompt · 策略配置', '模型版本 · 路由', '工具 · MCP Server', '索引 · 嵌入模型', '评估 Harness · 评分器'];
  s.push(k.text({ x: 40, y: 124, text: '制品清单：不只代码', size: 'label', tone: 'muted' }));
  arts.forEach((t, i) => s.push(k.box({ x: 40, y: 138 + i * 46, w: 210, h: 38, title: t, titleSize: 'label', tone: i === 3 ? 'warn' : 'muted' })));
  s.push(`<path d="M 250 157 H 270 M 250 203 H 270 M 250 249 H 270 M 250 295 H 270 M 250 341 H 270 M 250 387 H 270 M 270 157 V 387" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  s.push(k.arrow({ points: [[270, 272], [296, 272]] }));

  s.push(k.box({ x: 296, y: 200, w: 190, h: 144, title: '隔离区', sub: '摘要 · 签名\nprovenance\n对照信任期望', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[486, 272], [512, 272]] }));
  s.push(k.box({ x: 512, y: 200, w: 190, h: 144, title: '晋级检查', sub: '漏洞 · 许可证\nSchema · 能力差异\n评估', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[702, 272], [728, 272]] }));
  s.push(k.box({ x: 728, y: 200, w: 192, h: 144, title: '可信 Registry', sub: '生产按摘要拉取\n不用浮动 tag\n不用模型别名', titleSize: 'body', tone: 'ok', strong: true }));

  s.push(k.box({ x: 296, y: 120, w: 624, h: 56, title: '信任期望先写好：源码仓库 · 构建器 · 签名者 · 模型供应商 · MCP 发布者', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[391, 176], [391, 200]], tone: 'muted' }));

  s.push(k.box({ x: 296, y: 366, w: 624, h: 56, title: '运行时持续验证：工具注册、模型路由、未知下载、新域名变化都告警', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[824, 344], [824, 366]], tone: 'accent' }));

  return k.figure({
    h: 540,
    title: 'Agent 供应链：每个制品都要说清从哪来、谁签的',
    subtitle: '摘要标识内容，签名绑定签名者，provenance 记录怎么构建：三者互补，都不等于“安全认证”',
    body: s.join('') + k.note({ x: 40, y: 446, w: 880, h: 60, lead: '出事时：', text: '用 SBOM 和 provenance 查受影响版本，撤销制品、轮换凭证、回滚到已知版本。' }),
  });
};
