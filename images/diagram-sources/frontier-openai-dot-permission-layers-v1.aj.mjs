export const meta = {
  name: 'frontier-openai-dot-permission-layers-v1',
  article: 'knowledge/frontier/frontier-openai-dots-always-on-agent.md',
  alt: 'OpenAI dot 的三层权限设计。第一层，主动研究：可以读接入的应用、形成记忆、提建议，但所用工具不能发消息、不能改应用里的内容、不能控制浏览器或电脑。第二层，有影响的动作要过自动审查，对照你的指令、已授予的权限、你写的规则和内置安全要求，结果分三种：直接做、要你批准、你自己来。第三层，你写的自定义规则分四档：不用问直接做、我说了再做、做之前先问我、交还给我；规则只是软约束，dot 会尽量遵守但可能出错，规则不授予访问权限，也不能覆盖内置安全要求。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 116, w: 880, h: 104, label: '① 主动研究：只看和想', tone: 'info' }));
  s.push(k.text({ x: 60, y: 172, text: '可以：读接入的应用 · 形成记忆 · 提建议', size: 'body', tone: 'ok' }));
  s.push(k.text({ x: 60, y: 202, text: '不能：发消息 · 改应用里的内容 · 控制浏览器或电脑', size: 'body', tone: 'bad' }));
  s.push(k.panel({ x: 40, y: 236, w: 880, h: 124, label: '② 有影响的动作：先过自动审查', tone: 'accent' }));
  s.push(k.box({ x: 60, y: 270, w: 300, h: 72, title: '对照四样东西', titleSize: 'body', sub: '指令 · 权限 · 你的规则 · 安全要求', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[360, 306], [400, 306]], tone: 'accent' }));
  [['直接做', 'ok'], ['要你批准', 'warn'], ['你自己来', 'bad']].forEach(([t, tone], i) => {
    s.push(k.box({ x: 400 + i * 176, y: 280, w: 160, h: 52, title: t, titleSize: 'body', tone }));
  });
  s.push(k.panel({ x: 40, y: 376, w: 880, h: 104, label: '③ 你写的规则：软约束', tone: 'warn' }));
  ['不用问直接做', '我说了再做', '做之前先问我', '交还给我'].forEach((t, i) => {
    s.push(k.box({ x: 60 + i * 214, y: 410, w: 198, h: 52, title: t, titleSize: 'label', tone: 'muted' }));
  });
  return k.figure({
    h: 600,
    title: 'OpenAI dot：常驻 Agent 的三层权限',
    subtitle: '能看不等于能做，能起草不等于能发送',
    body: s.join('') + k.note({ x: 40, y: 500, w: 880, h: 64, lead: '规则管不到的：', text: '规则不授予访问权限，也不能覆盖内置安全要求；dot 会尽量遵守，但可能出错。' }),
  });
};
