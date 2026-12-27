import still, { meta as base } from './process-thread-coroutine-boundaries-v4.aj.mjs';

export const meta = {
  name: 'process-thread-coroutine-boundaries-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '进程 A 有独立的虚拟地址空间，里面的内核线程各有自己的栈和寄存器',
    '同一进程的线程共享堆和全局数据，并发冲突访问要同步',
    '进程 B 是另一个地址空间，看不到 A 的私有内存',
    '线程由操作系统内核调度',
    '放大线程 A1：单线程事件循环，一次只跑一个 Task',
    '任务运行到等 IO 时让出，事件循环切到下一个任务',
    '跨进程要靠显式共享资源：文件、数据库、共享内存，按协议访问，有冲突才同步',
    '单线程里不并行；多线程运行时的协程才可以并行',
  ],
  at: [1,1,1,2,3,3,4,5,5,5,6,6,6,6,6,7,7,7,7,8],
}));
