export const meta = {
  name: 'prompt-versioning-experiment-v4',
  article: 'knowledge/llm/prompt/prompt-versioning.md',
  alt: 'Prompt 版本发布流程。一个版本是一份不可变清单，锁定指令模板、模型快照与参数、工具与 Schema、检索配置、输出结构和后处理。先离线评测：用代表性数据集和可重复的评分器，核心质量不低于基线、安全和格式用例全过、成本延迟不越线才晋级。再上线做稳定分流的 A/B 或灰度：按用户或账号固定分配到 A 或 B，只改变目标变量。按事先定好的主要指标、质量护栏、系统护栏和停止规则判断：达标就逐步扩大到全量，触发停止条件就回滚到上一版。只有把模板、模型、工具和输出结构一起锁定，A/B 结果才知道比较的是什么',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 112, w: 200, h: 320, label: '版本 = 不可变清单', tone: 'accent' }));
  ['指令模板', '模型快照 + 参数', '工具 + Schema', '检索配置', '输出结构 + 后处理'].forEach((t, i) => s.push(k.box({ x: 54, y: 156 + i * 54, w: 172, h: 44, title: t, titleSize: 'label', tone: 'default' })));
  s.push(k.arrow({ points: [[240, 272], [264, 272]] }));
  s.push(k.box({ x: 264, y: 176, w: 160, h: 192, title: '离线评测', sub: '代表性数据集\n可重复的评分器\n\n质量 ≥ 基线\n安全、格式全过\n成本延迟不越线', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[424, 272], [448, 272]] }));
  s.push(k.panel({ x: 448, y: 112, w: 200, h: 320, label: '稳定分流 A/B', tone: 'info' }));
  s.push(k.box({ x: 462, y: 156, w: 172, h: 88, title: '版本 A', sub: '按用户 / 账号\n固定分配', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 462, y: 256, w: 172, h: 88, title: '版本 B', sub: '只改目标变量', titleSize: 'label', tone: 'info' }));
  s.push(k.text({ x: 548, y: 376, text: '同一人多轮会话', size: 'note', anchor: 'middle', tone: 'muted' }));
  s.push(k.text({ x: 548, y: 400, text: '不来回切换版本', size: 'note', anchor: 'middle', tone: 'muted' }));
  s.push(k.arrow({ points: [[648, 272], [672, 272]] }));
  s.push(k.box({ x: 672, y: 176, w: 108, h: 192, title: '指标与\n护栏', sub: '主要指标\n质量护栏\n系统护栏\n停止规则', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[780, 236], [796, 236], [796, 180], [810, 180]], tone: 'ok' }));
  s.push(k.arrow({ points: [[780, 312], [796, 312], [796, 364], [810, 364]], tone: 'bad' }));
  s.push(k.box({ x: 810, y: 136, w: 110, h: 88, title: '逐步放量', sub: '每级有\n观察窗口', titleSize: 'label', tone: 'ok' }));
  s.push(k.box({ x: 810, y: 320, w: 110, h: 88, title: '回滚', sub: '回上一版\n清单', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 540,
    title: 'Prompt 版本：先离线过门槛，再上线做对照实验',
    subtitle: '离线评测回答「够不够格」，A/B 回答「对真实用户有没有更好」；指标和停止规则要事先写好',
    body: s.join('') + k.note({ x: 40, y: 456, w: 880, h: 52, lead: '一起锁定才可比：', text: 'A 和 B 若同时换了 Prompt、模型和检索，结论只能写成「包 B 优于包 A」。' }),
  });
};
