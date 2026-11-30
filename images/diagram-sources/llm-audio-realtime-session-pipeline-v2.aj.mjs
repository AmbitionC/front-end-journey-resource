export const meta = {
  name: 'llm-audio-realtime-session-pipeline-v2',
  article: 'knowledge/llm/dev/llm-audio-realtime.md',
  alt: '实时语音会话的信任边界和打断路径。浏览器用 getUserMedia 拿到用户授权的麦克风音频，只持有服务端签发的短期会话能力；长期 API 凭据和工具授权留在服务端。浏览器通过实时传输和模型会话交换音频帧，服务端负责签发会话、执行工具调用和审计。客户端用状态机代替一堆布尔值：空闲、请求权限、连接中、聆听、回复中、打断中、重连中、关闭；每个事件带会话 ID、turn ID 或 response ID，重复事件按 ID 去重。VAD 判断用户何时开始和结束说话。用户插话时要同时做三件事：停止本地尚未播放的音频、向会话发送取消当前响应的控制事件、记录用户实际听到的位置，避免把没播放的内容当成已交付。只做第一步只是静音，模型仍可能继续生成和计费',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 250, h: 150, title: '浏览器', sub: '麦克风授权\n只持有短期会话能力\nVAD · 播放缓冲', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 355, y: 120, w: 250, h: 150, title: '实时模型会话', sub: '音频帧进出\n每个事件带\nturn / response ID', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.box({ x: 670, y: 120, w: 250, h: 150, title: '应用服务端', sub: '签发短期会话\n长期凭据 · 工具授权\n审计', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[290, 180], [355, 180]] }));
  s.push(k.arrow({ points: [[355, 220], [290, 220]] }));
  s.push(k.arrow({ points: [[670, 195], [605, 195]], tone: 'warn' }));
  s.push(k.text({ x: 638, y: 182, text: '工具', size: 'label', anchor: 'middle', tone: 'warn' }));
  s.push(k.text({ x: 322, y: 166, text: '音频', size: 'label', anchor: 'middle', tone: 'muted' }));

  s.push(k.text({ x: 40, y: 306, text: '用户插话时，三件事都要做', size: 'label', tone: 'bad' }));
  const it = [['① 停本地播放', '清掉没播完的缓冲'], ['② 发取消事件', '否则模型继续生成、计费'], ['③ 记已听到的位置', '没播的不算已交付']];
  it.forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 300, y: 320, w: 280, h: 72, title: t, sub, titleSize: 'label', tone: 'bad' })));

  s.push(k.box({ x: 40, y: 416, w: 880, h: 52, title: '状态机：空闲 → 请求权限 → 连接 → 聆听 ⇄ 回复 → 打断 / 重连 → 关闭', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 580,
    title: '实时语音：浏览器只拿短期能力，打断是一条显式路径',
    subtitle: '长期凭据和工具授权都留在服务端',
    body: s.join('') + k.note({ x: 40, y: 492, w: 880, h: 60, lead: '只停播放不够：', text: '那只是静音，服务端还在生成；取消也不等于回滚已提交的状态。' }),
  });
};
