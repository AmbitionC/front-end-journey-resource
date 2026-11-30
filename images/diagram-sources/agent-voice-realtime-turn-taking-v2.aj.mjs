export const meta = {
  name: 'agent-voice-realtime-turn-taking-v2',
  article: 'knowledge/llm/agent/agent-voice.md',
  alt: 'Voice Agent 的两种架构对比。Speech-to-Speech：一个实时模型直接听音频、出音频，延迟低、语气自然，但中间文本和控制点少。串联架构：语音识别 STT、文本 Agent、语音合成 TTS 三段，每段可单独替换和检查，转录和工具调用更好控制，代价是延迟叠加。两种架构都要处理同样的问题：轮次检测（VAD、语义结束、按键说话，过敏会把停顿切成两轮，过迟增加延迟）；插话（停止或淡出正在播放的音频、取消未发送部分、告诉模型用户听到了多少）；工具调用期间给短而真实的进度提示，允许取消；传输上浏览器常用 WebRTC，服务端常用 WebSocket；断线恢复。延迟要拆成上传与 VAD、模型首音频、工具、TTS、网络抖动和播放缓冲，分别看 p50、p95、p99',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 128, text: 'Speech-to-Speech', size: 'body', tone: 'accent' }));
  s.push(k.box({ x: 40, y: 140, w: 140, h: 56, title: '用户语音', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[180, 168], [220, 168]] }));
  s.push(k.box({ x: 220, y: 140, w: 440, h: 56, title: '实时模型：直接听音频、出音频', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[660, 168], [700, 168]] }));
  s.push(k.box({ x: 700, y: 140, w: 220, h: 56, title: '延迟低 · 语气自然', titleSize: 'label', tone: 'ok' }));

  s.push(k.text({ x: 40, y: 236, text: '串联架构', size: 'body', tone: 'info' }));
  s.push(k.box({ x: 40, y: 248, w: 140, h: 56, title: '用户语音', titleSize: 'label', tone: 'muted' }));
  [['STT', 220], ['文本 Agent', 380], ['TTS', 540]].forEach(([t, x], i) => {
    s.push(k.arrow({ points: [[x - 40, 276], [x, 276]] }));
    s.push(k.box({ x, y: 248, w: 120, h: 56, title: t, titleSize: 'label', tone: 'info', strong: i === 1 }));
  });
  s.push(k.arrow({ points: [[660, 276], [700, 276]] }));
  s.push(k.box({ x: 700, y: 248, w: 220, h: 56, title: '可检查 · 延迟叠加', titleSize: 'label', tone: 'warn' }));

  s.push(k.text({ x: 40, y: 344, text: '两种都要处理', size: 'label', tone: 'muted' }));
  const it = [['轮次检测', 'VAD · 语义结束\n太灵切碎，太迟变慢'], ['插话', '停播 · 取消\n记下听到了多少'], ['工具等待', '真实的进度提示\n允许取消'], ['传输', '浏览器 WebRTC\n服务端 WebSocket']];
  it.forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 222, y: 358, w: 210, h: 84, title: t, sub, titleSize: 'label', tone: 'muted' })));

  return k.figure({
    h: 570,
    title: 'Voice Agent：一个模型直出，还是三段串联',
    subtitle: '架构选择影响延迟、控制点、转录和恢复',
    body: s.join('') + k.note({ x: 40, y: 466, w: 880, h: 64, lead: '延迟要拆开看：', text: '上传与 VAD、首音频、工具、TTS、网络抖动、播放缓冲分别看 p50/p95/p99。' }),
  });
};
