export const meta = {
  name: 'distributed-training-parallelism-straggler-telemetry-v1',
  article: 'knowledge/llm/basics/distributed-training-parallelism.md',
  alt: '训练进程上报阶段耗时，GPU节点的DCGM及主机采集器提供设备与资源信号，分片采集存储与调度映射共同支持按rank到GPU的关联诊断；硬件遥测不直接等于慢节点根因',
};

export default (k) => k.figure({
  h: 650,
  title: '慢 rank 定位：训练耗时关联到节点与 GPU',
  subtitle: '通用采集架构示意；不代表某个真实集群的实现',
  body: [
    k.frame({ x: 40, y: 110, w: 400, h: 280, label: 'GPU 节点 × N：限定采集权限与开销' }),
    k.box({ x: 60, y: 155, w: 360, h: 84, title: '训练进程 / rank', sub: '数据等待 · 计算 · 通信阶段耗时', tone: 'accent' }),
    k.box({ x: 60, y: 275, w: 360, h: 84, title: 'DCGM + 主机采集器', sub: 'GPU · CPU · 磁盘 · 网络遥测', tone: 'info' }),
    k.box({ x: 550, y: 155, w: 370, h: 84, title: '按集群 / 节点分片采集存储', sub: '轻量趋势常驻，详细 profile 按需', tone: 'accent' }),
    k.box({ x: 550, y: 275, w: 370, h: 84, title: '调度与训练启动元数据', sub: 'rank / 并行组 ↔ Pod / 节点 / GPU', tone: 'info' }),
    k.arrow({ points: [[420, 197], [550, 197]] }),
    k.arrow({ points: [[420, 317], [485, 317], [485, 220], [550, 220]] }),
    k.box({ x: 195, y: 440, w: 570, h: 86, title: '按任务、通信组和时间窗关联诊断', sub: '先找慢阶段，再比对设备与资源证据', tone: 'accent' }),
    k.arrow({ points: [[735, 239], [945, 239], [945, 483], [765, 483]] }),
    k.arrow({ points: [[735, 359], [735, 440]], dashed: true, tone: 'info' }),
    k.text({ x: 440, y: 565, text: '同时监控：采集器存活 · 数据新鲜度 · 抓取失败 · 背压', anchor: 'middle', size: 'body' }),
    k.note({ x: 40, y: 590, w: 880, h: 42, lead: '避免误判：', text: '通信等待最久的 rank，可能在等另一个迟到的 rank。' }),
  ].join(''),
});
