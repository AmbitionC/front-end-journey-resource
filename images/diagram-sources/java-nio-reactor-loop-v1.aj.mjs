export const meta = {
  name: 'java-nio-reactor-loop-v1',
  article: 'knowledge/backend/java/java-nio-reactor.md',
  alt: 'Reactor 模型：多个连接的 Channel 注册到 Selector，事件循环线程 select 出就绪的连接后非阻塞读写并维护连接状态；耗时业务交给工作线程池，结果放回任务队列，由原事件循环在下一轮写回',
};
export default (k) => k.figure({
  h: 580,
  title: 'Reactor：一个线程等很多连接，耗时活交出去',
  subtitle: 'Java NIO Selector；底层用 epoll、kqueue 还是别的由平台决定',
  body: [
    k.box({ x: 40, y: 130, w: 200, h: 150, title: '连接 A / B / C …', sub: '各自一个 Channel\n设为非阻塞', tone: 'muted' }),
    k.box({ x: 330, y: 170, w: 180, h: 76, title: 'Selector', sub: '等任一连接就绪', tone: 'info' }),
    k.box({ x: 600, y: 130, w: 320, h: 150, title: '事件循环线程', sub: '1. select() 拿到就绪的 key\n2. 非阻塞读写，更新连接状态\n3. 处理任务队列里的回写', tone: 'accent' }),
    k.arrow({ points: [[240, 208], [330, 208]], label: 'register' }),
    k.arrow({ points: [[510, 208], [600, 208]], label: '就绪 key' }),
    k.box({ x: 600, y: 370, w: 320, h: 76, title: '工作线程池', sub: '查库、调下游、重计算', tone: 'warn' }),
    k.box({ x: 260, y: 370, w: 250, h: 76, title: '任务队列', sub: '结果排队等原循环处理', tone: 'info' }),
    k.arrow({ points: [[760, 280], [760, 370]], tone: 'warn', label: '交出耗时业务', labelAt: [772, 330], labelAnchor: 'start' }),
    k.arrow({ points: [[600, 408], [510, 408]], label: '结果' }),
    k.arrow({ points: [[385, 370], [385, 320], [640, 320], [640, 280]], label: 'wakeup，下一轮写回', labelAt: [400, 310], labelAnchor: 'start' }),
    k.note({ x: 40, y: 490, w: 880, h: 56, lead: '事件循环里不能阻塞：', text: '一个慢操作会拖住这个线程上的所有连接。' }),
  ].join(''),
});
