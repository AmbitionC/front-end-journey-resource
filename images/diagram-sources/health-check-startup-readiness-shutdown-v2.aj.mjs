export const meta = {
  name: 'health-check-startup-readiness-shutdown-v2',
  article: 'knowledge/backend/ops/health-check.md',
  alt: '服务实例的健康状态和三类探针。状态依次是：启动中，startup 探针通过前不检查其他探针；就绪，readiness 通过才接流量；排空中，收到 SIGTERM 后先摘流量；已终止，清理连接后退出。就绪和暂时不就绪之间可以来回切换，依赖抖动时只摘流量不重启。慢启动应用要给启动探针足够时间。优雅关闭顺序：readiness 置为失败，等负载均衡摘除，处理完在途请求，关闭连接池，最后退出。三类探针：startup 只回答启动完成没有；readiness 回答能不能接流量，可以检查关键依赖；liveness 只在进程卡死、无法自愈时触发重启，不要检查外部依赖',
};

export default (k) => {
  const s = [];
  const st = [['启动中', 'startup 通过前\n不查其他探针', 'muted'], ['就绪', 'readiness 通过\n才接流量', 'ok'], ['排空中', '收到 SIGTERM\n先摘流量', 'warn'], ['已终止', '清理连接后\n进程退出', 'muted']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 130, w: 208, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 1 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 172], [x + 224, 172]] }));
  });
  s.push(k.box({ x: 40, y: 260, w: 208, h: 84, title: '慢启动应用', sub: '给启动探针足够时间\n免得被误杀', titleSize: 'label', tone: 'muted', dashed: true }));
  s.push(k.arrow({ points: [[368, 214], [368, 260]], both: true }));
  s.push(k.box({ x: 264, y: 260, w: 208, h: 84, title: '暂时不就绪', sub: '依赖抖动时\n只摘流量不重启', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[592, 214], [592, 260]], dashed: true }));
  s.push(k.box({ x: 488, y: 260, w: 432, h: 84, title: '优雅关闭顺序', sub: 'readiness 置为失败 → 等负载均衡摘除\n处理完在途请求 → 关连接池 → 退出', titleSize: 'label', tone: 'warn' }));
  [['startup 探针', '只回答一件事\n启动完成没有', 'muted'], ['readiness 探针', '能不能接流量\n可以查关键依赖', 'ok'], ['liveness 探针', '进程卡死才重启\n不要查外部依赖', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 390, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 610,
    title: '健康检查：启动、就绪、存活各管一件事',
    subtitle: '摘流量和重启是两种不同的处理',
    body: s.join('') + k.note({ x: 40, y: 504, w: 880, h: 64, lead: '常见事故：', text: 'liveness 查数据库，数据库一抖就把整批实例重启。' }),
  });
};
