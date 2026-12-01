export const meta = {
  name: 'algorithm-interval-scheduling-two-goals-v1',
  article: 'knowledge/cs/algorithm/algorithm-interval-scheduling.md',
  alt: '同一组会议 [1,4) [2,5) [4,7) [6,9) [8,10) 上的两个问题：最多参加几场按结束时间贪心，选出 [1,4) [4,7) [8,10) 共 3 场；最少几间会议室看任一时刻的最大并发，每段时间的并发数最大为 2，所以需要 2 间',
};
const IV = [[1, 4], [2, 5], [4, 7], [6, 9], [8, 10]];
const PICK = [0, 2, 4];
const COUNT = [0, 1, 2, 2, 2, 1, 2, 1, 2, 1];
const lane = (k, x0, pick) => IV.map(([s, e], i) => k.box({ x: x0 + s * 38, y: 160 + i * 46, w: (e - s) * 38, h: 34, title: `[${s},${e})`, titleSize: 'label', tone: pick ? (PICK.includes(i) ? 'accent' : 'muted') : 'info', dashed: pick && !PICK.includes(i) })).join('') +
  Array.from({ length: 11 }, (_, t) => k.text({ x: x0 + t * 38, y: 416, text: String(t), size: 'note', tone: 'muted', anchor: 'middle' })).join('');
export default (k) => k.figure({
  h: 620,
  title: '区间调度：同一组会议，两个不同的问题',
  subtitle: '区间都是 [开始, 结束)；排序都要做，但贪心的依据不一样',
  body: [
    k.panel({ x: 40, y: 112, w: 430, h: 420, label: '最多参加几场：按结束时间选' }),
    lane(k, 65, true),
    k.text({ x: 60, y: 468, text: '选 [1,4) → [4,7) → [8,10)', size: 'label', tone: 'accent' }),
    k.text({ x: 60, y: 500, text: '结束最早的先选，给后面留最多空档：3 场', size: 'label', tone: 'sec' }),
    k.panel({ x: 490, y: 112, w: 430, h: 420, label: '最少几间会议室：看最大并发' }),
    lane(k, 515, false),
    k.cells({ x: 515, y: 440, values: COUNT, cw: 38, ch: 36, indices: false, mark: Object.fromEntries(COUNT.map((c, i) => [i, c === 2 ? 'warn' : undefined]).filter(([, v]) => v)), textSize: 'label' }),
    k.text({ x: 510, y: 504, text: '每段时间同时进行几场，最大 2 → 至少 2 间', size: 'label', tone: 'sec' }),
    k.note({ x: 40, y: 552, w: 880, h: 48, lead: '会议室数这样算：', text: '开始、结束拆成事件按时间扫，或按开始排序配最小堆存结束时间。' }),
  ].join(''),
});
