export const meta = {
  name: 'java-collections-choose-v1',
  article: 'knowledge/backend/java/java-collections.md',
  alt: '集合选型先问是否按 key 查值，是就选不继承 Collection 的 Map；否则按元素怎么用选：要去重选 Set，按位置或顺序访问选 List，排队待处理选 Queue 或 Deque，每类下面列出常用实现',
};
export default (k) => k.figure({
  h: 650,
  title: '集合选型：先定接口合同，再挑实现',
  subtitle: '这是选型顺序，不是继承图；Map 不继承 Collection',
  body: [
    k.box({ x: 300, y: 120, w: 360, h: 64, title: '要按 key 查 value 吗？', tone: 'info' }),
    k.box({ x: 700, y: 210, w: 220, h: 110, title: 'Map', sub: 'HashMap 通用\nTreeMap 按 key 排序\nConcurrentHashMap 并发', tone: 'accent' }),
    k.arrow({ points: [[660, 152], [810, 152], [810, 210]], tone: 'accent', label: '是', labelAt: [735, 144] }),
    k.box({ x: 300, y: 250, w: 360, h: 64, title: '否：元素要怎么用？', tone: 'info' }),
    k.arrow({ points: [[480, 184], [480, 250]], label: '否', labelAt: [492, 222], labelAnchor: 'start' }),
    k.box({ x: 40, y: 400, w: 260, h: 120, title: 'Set', sub: 'HashSet 通用\nLinkedHashSet 保插入序\nTreeSet 排序', tone: 'accent' }),
    k.box({ x: 350, y: 400, w: 260, h: 120, title: 'List', sub: 'ArrayList 首选\n随机访问 O(1)\nLinkedList 很少更优', tone: 'accent' }),
    k.box({ x: 660, y: 400, w: 260, h: 120, title: 'Queue / Deque', sub: 'ArrayDeque 栈和队列\nPriorityQueue 按优先级\nBlockingQueue 线程间', tone: 'accent' }),
    k.arrow({ points: [[400, 314], [400, 350], [170, 350], [170, 400]], label: '去重', labelAt: [182, 382], labelAnchor: 'start' }),
    k.arrow({ points: [[480, 314], [480, 400]], label: '按位置 / 顺序', labelAt: [492, 382], labelAnchor: 'start' }),
    k.arrow({ points: [[560, 314], [560, 350], [790, 350], [790, 400]], label: '排队待处理', labelAt: [802, 382], labelAnchor: 'start' }),
    k.note({ x: 40, y: 556, w: 880, h: 56, lead: '选完接口再核对：', text: '是否可修改、能不能放 null、要不要线程安全、数据量多大。' }),
  ].join(''),
});
