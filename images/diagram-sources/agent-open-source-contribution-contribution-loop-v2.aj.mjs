export const meta = {
  name: 'agent-open-source-contribution-contribution-loop-v2',
  article: 'knowledge/career/agent-open-source-contribution.md',
  alt: '参与 Agent 开源项目的贡献闭环。第一步选健康的项目：看许可证、近期提交和发布是否活跃、issue 和 PR 有没有人响应，Agent 项目还要看模型 provider、工具插件、sandbox 等核心依赖有没有人维护，Star 数不代表健康。第二步读贡献者契约：README、license、CONTRIBUTING、行为规范、历史 issue 和 PR。第三步从可验证的问题开始：写清最小复现、期望和实际、环境和版本；涉及 API 或架构的改动先写设计草案，等维护者确认方向；安全漏洞走私密渠道。第四步建立本地闭环：先跑原始测试，复现 bug 先写能失败的测试再做最小修复，默认 CI 不调真实付费模型。第五步提交可审查的小 PR，一个 PR 只解决一个问题，说明问题、方案、验证和风险。第六步和 review 协作，把反馈当技术约束讨论。是否合并由维护者决定；合并后继续关注回归和后续问题。文档、复现、issue 整理等非代码贡献同样有价值；用 AI 辅助时提交者对每一行负责',
};

export default (k) => {
  const s = [];
  const st = [
    ['① 选健康项目', '许可证 · 近期活跃\nissue 有人回 · 依赖有人管', 'muted'],
    ['② 读贡献者契约', 'README · CONTRIBUTING\n行为规范 · 历史 PR', 'muted'],
    ['③ 先对齐问题', '最小复现 · 版本环境\n大改先写设计等确认', 'accent'],
    ['④ 本地闭环', '先跑原有测试\n失败测试 → 最小修复', 'info'],
    ['⑤ 小 PR', '一个 PR 一个问题\n写清方案、验证、风险', 'info'],
    ['⑥ 与 review 协作', '反馈当技术约束\n讨论，不机械照改', 'info'],
  ];
  st.forEach(([t, sub, tone], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = row === 0 ? 40 + col * 300 : 640 - col * 300;
    const y = 130 + row * 150;
    s.push(k.box({ x, y, w: 280, h: 100, title: t, sub, titleSize: 'body', tone, strong: i === 2 }));
  });
  s.push(k.arrow({ points: [[320, 180], [340, 180]] }));
  s.push(k.arrow({ points: [[620, 180], [640, 180]] }));
  s.push(k.arrow({ points: [[780, 230], [780, 280]] }));
  s.push(k.arrow({ points: [[640, 330], [620, 330]] }));
  s.push(k.arrow({ points: [[340, 330], [320, 330]] }));
  s.push(k.arrow({ points: [[180, 380], [180, 410]] }));
  s.push(k.box({ x: 40, y: 410, w: 420, h: 64, title: '是否合并由维护者决定', sub: '合并后继续跟进回归和后续问题', titleSize: 'label', tone: 'ok' }));
  s.push(k.box({ x: 480, y: 410, w: 440, h: 64, title: '非代码贡献同样算数', sub: '文档 · 复现报告 · issue 整理 · 兼容矩阵', titleSize: 'label', tone: 'muted', dashed: true }));

  return k.figure({
    h: 590,
    title: '参与开源：用小而完整的改动建立信任',
    subtitle: '先理解项目的目标、治理和维护成本，再动手写代码',
    body: s.join('') + k.note({ x: 40, y: 498, w: 880, h: 62, lead: '用 AI 辅助：', text: '提交者对每一行负责，AI 该缩短你的验证，而不是把验证成本转嫁给 reviewer。' }),
  });
};
