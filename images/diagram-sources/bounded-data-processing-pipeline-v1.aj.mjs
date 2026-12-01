export const meta = {
  name: 'bounded-data-processing-pipeline-v1',
  article: 'knowledge/data/processing/bounded-data-processing.md',
  alt: '有界数据处理链路：按条数和字节上限读取一个块，受限并发地转换，结果进入有界写出队列，再写出落盘，落盘成功才推进检查点；下游变慢时背压一路传回读取端；内存峰值要把读缓冲、当前块、在途任务临时对象和队列中待写结果逐项相加',
};
const X = [40, 220, 400, 580, 760];
const STAGES = [
  ['读取一个块', '条数 + 字节上限', 'info'],
  ['受限并发转换', '最多 N 个在途', 'accent'],
  ['有界写出队列', '容量 Q', 'warn'],
  ['写出落盘', '确认写成功', 'info'],
  ['推进检查点', '失败可从这里重来', 'ok'],
];
export default (k) => k.figure({
  h: 600,
  title: '流式分块：每一段都有上界，慢了就往回压',
  subtitle: '只换成流式读取不够：结果、任务和缓存继续堆在内存里，峰值照样失控',
  body: [
    ...STAGES.map(([t, s, tone], i) => k.box({ x: X[i], y: 150, w: 160, h: 90, title: t, sub: s, tone })),
    ...[0, 1, 2].map((i) => k.arrow({ points: [[X[i] + 160, 195], [X[i + 1], 195]] })),
    k.arrow({ points: [[740, 195], [760, 195]], tone: 'ok', label: '成功后', labelAt: [750, 140] }),
    k.arrow({ points: [[660, 240], [660, 284], [120, 284], [120, 240]], tone: 'warn', dashed: true, label: '下游变慢：背压一路传回读取端', labelAt: [390, 274] }),
    k.box({ x: 40, y: 330, w: 880, h: 84, title: '内存峰值逐项相加', sub: '读缓冲 + 当前块 + 在途任务的临时对象 + 队列里的待写结果', tone: 'info' }),
    k.box({ x: 40, y: 434, w: 880, h: 56, title: '只按条数限块不够：单条记录也可能很大，还要限字节；解析器、压缩和跨块聚合会改变工作集', tone: 'warn' }),
    k.note({ x: 40, y: 516, w: 880, h: 52, lead: '先限制在途，再讨论并发：', text: '并发数加上去之前，先确认每一段都有上界。' }),
  ].join(''),
});
