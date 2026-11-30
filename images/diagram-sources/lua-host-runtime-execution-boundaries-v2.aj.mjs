export const meta = {
  name: 'lua-host-runtime-execution-boundaries-v2',
  article: 'knowledge/backend/runtime/lua-host-runtime.md',
  alt: 'Lua 脚本运行的三层边界。在可丢弃的 worker 进程里：宿主控制器调用和恢复 Lua VM，在批次之间检查取消标志；Lua VM 执行脚本，可以 yield 让出；脚本调用宿主注册的原生或 I/O 函数时，如果这些函数阻塞，指令 hook 也管不到，因为指令 hook 只观察 Lua 指令。进程外的监督器在超时后终止整个 worker 进程，不依赖脚本配合。但终止执行不会撤销已经提交的外部写入，要靠提交前检查版本和幂等来保证正确。长业务逻辑的做法：先在应用侧算好候选更新，提交前再检查目标版本和业务条件，只执行必要的短更新',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 110, w: 600, h: 300, label: 'Worker 进程（可丢弃）' }));
  s.push(k.box({ x: 60, y: 150, w: 240, h: 84, title: '宿主控制器', sub: '调用 / 恢复 Lua\n批次间检查取消', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 360, y: 150, w: 260, h: 84, title: 'Lua VM', sub: '执行脚本\n可以 yield 让出', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[300, 192], [360, 192]], both: true }));
  s.push(k.arrow({ points: [[420, 234], [420, 262], [180, 262], [180, 300]] }));
  s.push(k.box({ x: 60, y: 300, w: 240, h: 84, title: '原生 / I/O 函数', sub: '宿主注册的接口\n阻塞时 hook 管不到', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[560, 234], [560, 300]], tone: 'muted', dashed: true }));
  s.push(k.box({ x: 360, y: 300, w: 260, h: 84, title: '指令 hook', sub: '只观察 Lua 指令', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 680, y: 110, w: 240, h: 112, title: '外部监督器', sub: '超时就终止\n整个 worker 进程\n不靠脚本配合', titleSize: 'label', tone: 'ok' }));
  s.push(k.arrow({ points: [[680, 166], [640, 166]], tone: 'ok' }));
  s.push(k.box({ x: 680, y: 260, w: 240, h: 150, title: '外部副作用', sub: '已提交的写入\n不会因终止而撤销\n靠提交前检查版本\n和幂等保证', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 550,
    title: 'Lua 宿主运行时：语言、宿主接口、进程是三层边界',
    subtitle: '脚本长不等于慢；风险取决于工作量、数据规模和宿主怎么执行',
    body: s.join('') + k.note({ x: 40, y: 442, w: 880, h: 64, lead: '长业务逻辑：', text: '先在应用侧算好，提交前再检查版本，只做短更新。' }),
  });
};
