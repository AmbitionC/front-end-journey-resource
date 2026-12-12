export const meta = {
  name: 'frontier-openai-gpt63-astra-media-v1',
  article: 'knowledge/frontier/frontier-openai-gpt63-astra.md',
  alt: '以前的模型处理录音和视频，要先靠工具把声音转成文字、从视频里抽出几张图，语气、背景音和细微的动作就丢了。GPT-6.3 Astra 直接把声音当成 token 来读，视频的多帧合在一起编码，比一帧一帧处理省 token；遇到没看清的地方，还能自己决定回头用更高帧率重看几秒，或者再听一遍。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 420, h: 290, label: '以前：先用工具转一遍', tone: 'warn' }));
  [['声音 → 转成文字', '语气、背景音都丢了'], ['视频 → 抽几张图', '帧和帧之间的动作看不到'], ['模型只读文字和图片', '拿到的是二手材料']].forEach(([a, b], i) => {
    const y = 196 + i * 70;
    s.push(k.text({ x: 64, y, text: a, size: 'body', weight: 700 }));
    s.push(k.text({ x: 64, y: y + 28, text: b, size: 'label', tone: 'sec' }));
  });
  s.push(k.arrow({ points: [[460, 275], [500, 275]] }));
  s.push(k.panel({ x: 500, y: 130, w: 420, h: 290, label: '现在：直接听、直接看', tone: 'ok' }));
  [['声音直接当 token 读', '和读文字、图片一样'], ['多帧合在一起编码', '比一帧一帧处理省 token'], ['没看清就回头重看', '用更高帧率重看几秒，或再听一遍']].forEach(([a, b], i) => {
    const y = 196 + i * 70;
    s.push(k.text({ x: 524, y, text: a, size: 'body', weight: 700 }));
    s.push(k.text({ x: 524, y: y + 28, text: b, size: 'label', tone: 'sec' }));
  });
  return k.figure({
    h: 560,
    title: '模型自己听录音、看视频',
    subtitle: '不再只靠转写稿和截图',
    body: s.join('') + k.note({ x: 40, y: 450, w: 880, h: 64, lead: '能用在哪：', text: 'ChatGPT、Codex，以及 Responses API 和 Agents API。' }),
  });
};
