export const meta = {
  name: 'llm-model-routing-policy-decision-v2',
  article: 'knowledge/llm/dev/llm-model-routing.md',
  alt: '模型路由的两阶段决策。业务方提交任务画像而不是模型名，路由器的输入分四组：任务需求（模态、上下文规模、工具、结构化输出、流式）、治理约束（允许的供应商、数据区域、保留策略、敏感等级）、服务目标（首 token、总延迟、最低质量、单位成本上限）、运行状态（健康、限流、队列、近期质量、熔断）。候选来自带证据的能力目录，每条记录 provider、api、model、region 的能力、限制、价格版本、数据政策、健康和最后验证时间。第一阶段硬门禁只回答能不能用，模态、上下文、工具、区域、租户白名单、敏感数据、最低质量任一不满足就淘汰，不能用更低价格补偿。第二阶段在合格候选里打分：质量减延迟减成本加健康置信度，保存每一项贡献，成本按完成一个合格任务算，包括重试、工具回合和修复。最后记录路由计划：主候选、允许的备用候选和禁止降级原因；没有合格备用项的高风险请求安全失败或转人工。实际延迟、用量、费用和校验结果回写，更新估计',
};

export default (k) => {
  const s = [];
  const inp = [['任务需求', '模态 · 上下文 · 工具'], ['治理约束', '供应商 · 区域 · 敏感等级'], ['服务目标', '延迟 · 最低质量 · 成本上限'], ['运行状态', '健康 · 限流 · 熔断']];
  inp.forEach(([t, sub], i) => s.push(k.box({ x: 40, y: 130 + i * 70, w: 220, h: 60, title: t, sub, titleSize: 'label', tone: 'muted' })));
  s.push(`<path d="M 260 160 H 280 M 260 230 H 280 M 260 300 H 280 M 260 370 H 280 M 280 160 V 370" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  s.push(k.arrow({ points: [[280, 265], [304, 265]] }));

  s.push(k.box({ x: 304, y: 180, w: 190, h: 170, title: '① 硬门禁', sub: '能不能用？\n任一不满足就淘汰\n便宜也不能补偿', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[494, 265], [520, 265]] }));
  s.push(k.box({ x: 520, y: 180, w: 190, h: 170, title: '② 评分', sub: '质量 − 延迟 − 成本\n+ 健康置信度\n每项贡献都留下', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[710, 265], [736, 265]] }));
  s.push(k.box({ x: 736, y: 180, w: 184, h: 170, title: '路由计划', sub: '主候选\n允许的备用\n禁止降级原因', titleSize: 'body', tone: 'ok' }));

  s.push(k.box({ x: 304, y: 112, w: 406, h: 48, title: '能力目录：每条带证据和最后验证时间', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[399, 160], [399, 180]], tone: 'info' }));
  s.push(k.arrow({ points: [[615, 160], [615, 180]], tone: 'info' }));

  s.push(k.box({ x: 304, y: 374, w: 616, h: 56, title: '成本按“完成一个合格任务”算：首调 + 重试 + 工具回合 + 修复', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[615, 374], [615, 350]], tone: 'muted', dashed: true }));

  return k.figure({
    h: 550,
    title: '模型路由：先过硬门禁，再在合格候选里打分',
    subtitle: '业务方提交任务画像，而不是直接点名某个模型',
    body: s.join('') + k.note({ x: 40, y: 456, w: 880, h: 64, lead: '没有合格备用项：', text: '高风险请求就安全失败或转人工；降级到不支持工具的模型还假装执行成功，比报错更危险。' }),
  });
};
