export const meta = {
  name: 'data-orchestration-dag-retry-backfill-v2',
  article: 'knowledge/data/pipeline/data-orchestration.md',
  alt: '数据编排 DAG 的运行方式。任务依次是：等上游就绪，用传感器或数据就绪信号而不是固定时间；抽取；转换；发布，原子切换分区。每次 Run 绑定一个逻辑日期，只写自己的分区：Run 11-28 写 dt=11-28，Run 11-29 写 dt=11-29，Run 11-30 写 dt=11-30，互不覆盖。重试用指数退避，任务幂等才安全；Backfill 是受控的再计算，要限制并发，不挤占日常任务；SLA 告警覆盖晚到和失败，并有明确 owner 处理。逻辑日期不是启动时间，11 月 30 日凌晨跑的通常是 29 日的数据',
};

export default (k) => {
  const s = [];
  const st = [['等上游就绪', '数据就绪信号\n不靠固定时间', 'muted'], ['抽取', '只读本区间\n的数据', 'info'], ['转换', '同样输入\n同样输出', 'accent'], ['发布', '原子切换分区\n下游只见完整数据', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 130, w: 208, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 3 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 172], [x + 224, 172]] }));
  });
  s.push(k.panel({ x: 40, y: 250, w: 880, h: 140, label: '每次 Run 绑定一个逻辑日期，只写自己的分区' }));
  ['11-28', '11-29', '11-30'].forEach((d, i) => s.push(k.box({ x: 56 + i * 288, y: 292, w: 272, h: 84, title: `Run ${d}`, sub: `写入 dt=${d}\n不覆盖其他分区`, titleSize: 'label', tone: i === 2 ? 'info' : 'muted' })));
  [['重试', '指数退避\n任务幂等才安全', 'warn'], ['Backfill', '受控再计算\n限并发，不挤占日常', 'accent'], ['SLA 告警', '晚到和失败都报\n有明确 owner', 'info']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 420, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 640,
    title: '数据编排：DAG、逻辑日期、重试与回填',
    subtitle: '每次运行对应明确的数据区间',
    body: s.join('') + k.note({ x: 40, y: 534, w: 880, h: 64, lead: '逻辑日期不是启动时间：', text: '30 日凌晨跑的通常是 29 日的数据。' }),
  });
};
