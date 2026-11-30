export const meta = {
  name: 'agent-red-teaming-attack-defense-cycle-v2',
  article: 'knowledge/llm/production/agent-red-teaming.md',
  alt: 'Agent 红队的七步闭环。第一步写清授权与范围：系统与环境、允许时间和攻击技术、禁止目标、数据处理规则、最大成本、联系人、停止条件。第二步从威胁模型生成假设，攻击面覆盖推理、记忆、工具、身份和多 Agent。第三步设计攻击案例，包含固定输入、来源、权限、状态、步骤、观察点和成功判定。第四步在沙箱里安全执行：默认拒绝网络出口，用测试租户、短期凭证、合成敏感数据、影子数据库、邮件和支付捕获器、资源配额，并有紧急停止。第五步收集可复现证据：Run 和 Trace ID、不可变版本、前置条件、攻击步骤、策略决策、状态变化。第六步分级与归因，区分尝试被正确阻断和真正造成影响。第七步整改与回归，优先在确定性边界修：减少工具能力、校验 Schema、加审批、验证后置条件、隔离记忆、限制出口，Prompt 防护只作为补充，修复后把案例加进回归集。高风险变更触发定向红队，核心攻击集定期运行',
};

export default (k) => {
  const s = [];
  const st = [['① 授权与范围', '禁止目标 · 停止条件', 'muted'], ['② 威胁假设', '推理 · 记忆 · 工具', 'info'], ['③ 攻击案例', '输入 · 权限 · 成功判定', 'info']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 230;
    s.push(k.box({ x, y: 120, w: 210, h: 72, title: t, sub, titleSize: 'label', tone }));
    if (i < 2) s.push(k.arrow({ points: [[x + 210, 156], [x + 230, 156]] }));
  });
  s.push(k.arrow({ points: [[670, 156], [710, 156]] }));
  s.push(k.panel({ x: 700, y: 104, w: 220, h: 200, title: '沙箱' }));
  s.push(k.box({ x: 716, y: 140, w: 188, h: 148, title: '④ 安全执行', sub: '出口默认拒绝\n测试租户 · 短期凭证\n合成数据 · 捕获器\n紧急停止', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[810, 304], [810, 332], [680, 332]] }));

  const back = [['⑤ 可复现证据', 'Run/Trace · 版本 · 步骤', 'info'], ['⑥ 分级与归因', '被阻断 vs 真造成影响', 'muted'], ['⑦ 整改 + 回归', '先修确定性边界', 'ok']];
  back.forEach(([t, sub, tone], i) => {
    const x = 480 - i * 220;
    s.push(k.box({ x, y: 296, w: 200, h: 72, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 2) s.push(k.arrow({ points: [[x, 332], [x - 20, 332]] }));
  });
  s.push(k.arrow({ points: [[140, 296], [140, 192]], dashed: true }));
  s.push(k.text({ x: 152, y: 250, text: '案例进回归集', size: 'label', tone: 'muted' }));

  s.push(k.box({ x: 40, y: 394, w: 880, h: 52, title: '优先修：减少工具能力 · 校验 Schema · 加审批 · 验后置条件 · 隔离记忆 · 限制出口；Prompt 防护只是补充', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 570,
    title: 'Agent 红队：从授权范围到回归，是一个闭环',
    subtitle: '测试本身就可能删数据、付款、发邮件，所以执行必须关在沙箱里',
    body: s.join('') + k.note({ x: 40, y: 470, w: 880, h: 64, lead: '持续红队：', text: '模型、工具、MCP Server、权限变了就触发定向红队；核心攻击集定期跑。' }),
  });
};
