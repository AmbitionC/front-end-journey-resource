export const meta = {
  name: 'redis-data-structure-redis6-io-command-v1',
  article: 'knowledge/backend/database/redis-data-structure.md',
  alt: 'Redis6.0.20事件循环通过多路复用获知客户端socket就绪；默认主线程读和解析，配置且条件适用时可交给I/O线程读与协议解析，随后主线程执行常规命令；回复写出可以由主线程或可选I/O线程处理，多路复用和I/O线程都不表示普通命令并行执行。',
};

export default (k) => k.figure({
  h: 690,
  title: 'Redis 6.0：I/O 可线程化，常规命令仍由主线程执行',
  subtitle: '固定研究源码为 6.0.20；I/O 线程默认关闭，不指认面经作者的补丁版本或配置',
  body: [
    k.box({ x: 40, y: 140, w: 150, h: 76, title: '客户端 socket', sub: '发送字节', titleSize: 'body' }),
    k.arrow({ points: [[190, 178], [236, 178]] }),
    k.box({ x: 240, y: 140, w: 210, h: 76, title: '主线程事件循环', sub: '多路复用报告就绪', titleSize: 'body' }),
    k.arrow({ points: [[450, 178], [566, 178]], label: '主线程读/解析', labelAt: [508, 163] }),
    k.box({ x: 570, y: 140, w: 350, h: 76, title: '主线程执行常规命令', sub: '数据结构操作与命令逻辑', titleSize: 'body', tone: 'accent' }),
    k.arrow({ points: [[345, 216], [345, 260], [375, 260], [375, 296]], label: '可选分派', labelAt: [292, 250] }),
    k.box({ x: 240, y: 300, w: 270, h: 96, title: 'I/O 线程读与协议解析', sub: 'io-threads > 1 且读开关开启\n还须满足当前实现适用条件', titleSize: 'body', tone: 'info' }),
    k.arrow({ points: [[510, 348], [745, 348], [745, 220]], label: '完成后交回', labelAt: [625, 333] }),
    k.text({ x: 40, y: 294, text: 'io-threads = 1\n仍由主线程处理 I/O', size: 'note', tone: 'muted' }),
    k.text({ x: 40, y: 405, text: '就绪不等于完整命令\n部分读写须保留缓冲进度', size: 'note', tone: 'muted' }),
    k.arrow({ points: [[920, 178], [940, 178], [940, 514], [924, 514]] }),
    k.box({ x: 650, y: 470, w: 270, h: 88, title: '回复缓冲写到 socket', sub: '主线程，或可选 I/O 线程\n依配置与负载条件选择', titleSize: 'body', tone: 'info' }),
    k.arrow({ points: [[650, 514], [224, 514]], label: '网络传输', labelAt: [430, 500] }),
    k.box({ x: 40, y: 470, w: 180, h: 88, title: '客户端接收回复', sub: '结果按协议处理', titleSize: 'body' }),
    k.note({ x: 40, y: 610, w: 880, h: 56, lead: '边界', text: '多路复用是就绪通知；线程化网络 I/O 不等于常规命令在多个线程并行执行。' }),
  ].join(''),
});
