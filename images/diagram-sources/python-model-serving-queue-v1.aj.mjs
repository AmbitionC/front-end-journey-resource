export const meta = {
  name: 'python-model-serving-queue-v1',
  article: 'knowledge/data/python/python-model-serving-workers.md',
  alt: '两个 API worker 只接收和校验请求，不加载模型，经有界队列交给一个模型服务；模型服务持有一份 GPU 权重和临时显存并负责批处理；Web 并发和设备并发因此分开受限，但要另外设计排队容量、满载行为、请求期限和客户端断开时的取消',
};
export default (k) => k.figure({
  h: 600,
  title: '模型单独驻留：Web 并发和设备并发分开限',
  subtitle: '教学方案之一；另一种是每个 worker 自带模型，两者都要实测，没有通用胜者',
  body: [
    k.box({ x: 60, y: 150, w: 220, h: 72, title: 'API worker 1', sub: '接收、校验，不加载模型', tone: 'info' }),
    k.box({ x: 60, y: 250, w: 220, h: 72, title: 'API worker 2', sub: '接收、校验，不加载模型', tone: 'info' }),
    k.arrow({ points: [[280, 186], [320, 186], [320, 236], [360, 236]] }),
    k.arrow({ points: [[280, 286], [320, 286], [320, 236]], head: false }),
    k.box({ x: 360, y: 180, w: 200, h: 112, title: '有界队列', sub: '容量、满载怎么办\n请求期限', tone: 'warn' }),
    k.arrow({ points: [[560, 236], [640, 236]] }),
    k.box({ x: 640, y: 140, w: 260, h: 192, title: '模型服务', sub: 'GPU 上一份权重\n临时显存\n批处理', tone: 'accent' }),
    k.text({ x: 170, y: 358, text: '受 Web 并发限制', size: 'label', tone: 'info', anchor: 'middle', weight: 600 }),
    k.text({ x: 770, y: 358, text: '受设备并发限制', size: 'label', tone: 'accent', anchor: 'middle', weight: 600 }),
    k.box({ x: 60, y: 390, w: 840, h: 72, title: '客户端断开时', sub: '排队中的任务撤不撤？已经开始的推理能不能停？都要单独设计', tone: 'warn', dashed: true }),
    k.note({ x: 40, y: 494, w: 880, h: 64, lead: '队列不保证显存共享或吞吐提升：', text: '它把两种并发分开，同时多出排队、序列化、取消和恢复的责任。' }),
  ].join(''),
});
