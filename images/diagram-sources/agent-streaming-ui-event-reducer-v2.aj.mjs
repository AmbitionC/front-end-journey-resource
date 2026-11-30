export const meta = {
  name: 'agent-streaming-ui-event-reducer-v2',
  article: 'knowledge/frontend/agent-ui/agent-streaming-ui.md',
  alt: 'Agent 流式 UI 从网络字节到渲染的管线。网络 chunk 的边界可能切断 UTF-8 字符或 JSON；先解码分帧拼出完整事件；每个 typed event 带 runId、eventId、seq、type 和 payload；序号校验时重复的忽略，出现缺口就暂停并请求补发；幂等的 Reducer 用纯函数把 state 和 event 变成新状态；渲染按动画帧或 30 到 60 毫秒批处理，不跟每个 token 同步。断线后客户端带着 lastAppliedSeq 请求 after=17 这样的重放，超出保留窗口时服务端返回 snapshot 和 nextSeq。传输层和逻辑事件分开：chunk 不等于 token 也不等于事件。取消有三层：关闭 UI、abort fetch、取消服务端 run，是三件事。去重靠 eventId 和 seq，相同的词可以合法出现两次，不能拿文本去重',
};

export default (k) => {
  const s = [];
  const st = [['网络 chunk', '可能切断\nUTF-8/JSON', 'muted'], ['解码分帧', '拼出完整\n事件', 'muted'], ['typed event', 'runId · seq\neventId · type', 'info'], ['序号校验', '重复就忽略\n缺口要补发', 'warn'], ['Reducer', '纯函数\n幂等', 'accent'], ['批量渲染', '每帧或\n30–60ms', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 150;
    s.push(k.box({ x, y: 130, w: 130, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 130, 172], [x + 150, 172]] }));
  });
  s.push(k.box({ x: 40, y: 270, w: 260, h: 84, title: 'Transport ≠ 事件', sub: 'SSE 或 fetch 流\nchunk ≠ token ≠ 事件', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[555, 214], [555, 270]], tone: 'warn', dashed: true }));
  s.push(k.box({ x: 340, y: 270, w: 300, h: 84, title: '断线重放', sub: 'after = lastAppliedSeq\n超出窗口给 snapshot', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[405, 270], [405, 214]], tone: 'ok', dashed: true }));
  s.push(k.box({ x: 680, y: 270, w: 240, h: 84, title: '取消有三层', sub: '关 UI · abort fetch\n取消服务端 run', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 500,
    title: 'Agent 流式 UI：字节 → 事件 → 幂等 Reducer → 渲染',
    subtitle: '顺滑来自协议可恢复、Reducer 可证明，而不是更频繁地 setState',
    body: s.join('') + k.note({ x: 40, y: 386, w: 880, h: 64, lead: '去重靠 eventId 和 seq：', text: '相同的词可以合法出现两次，不能拿文本去重。' }),
  });
};
