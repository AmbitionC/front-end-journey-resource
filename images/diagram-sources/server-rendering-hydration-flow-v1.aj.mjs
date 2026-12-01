export const meta = {
  name: 'server-rendering-hydration-flow-v1',
  article: 'knowledge/fe/browser/server-rendering-hydration.md',
  alt: 'SSR 与 hydration 的分工：服务器取数据、把组件渲染成 HTML 并附上初始数据；浏览器解析 HTML 后就能显示内容，再下载执行客户端代码，用同一份初始数据接管已有 DOM、绑定事件后才可交互；两边初始数据不一致会导致不匹配',
};
export default (k) => k.figure({
  h: 640,
  title: 'SSR 让人先看到，hydration 让人点得动',
  subtitle: '箭头表示依赖，不要求 HTML 全部传完才开始执行客户端脚本',
  body: [
    k.panel({ x: 40, y: 112, w: 880, h: 136, label: '服务器' }),
    k.box({ x: 60, y: 148, w: 220, h: 80, title: '取数据', sub: '请求时或构建时', tone: 'info' }),
    k.box({ x: 340, y: 148, w: 260, h: 80, title: '渲染组件为 HTML', sub: 'renderToString 等', tone: 'info' }),
    k.box({ x: 660, y: 148, w: 240, h: 80, title: 'HTML + 初始数据', sub: '数据序列化进页面', tone: 'info' }),
    k.arrow({ points: [[280, 188], [340, 188]] }),
    k.arrow({ points: [[600, 188], [660, 188]] }),
    k.arrow({ points: [[780, 228], [780, 276], [170, 276], [170, 326]] }),
    k.panel({ x: 40, y: 290, w: 880, h: 176, label: '浏览器' }),
    k.box({ x: 60, y: 326, w: 220, h: 80, title: '解析 HTML', sub: '显示文字、原生链接可用', tone: 'ok' }),
    k.box({ x: 340, y: 326, w: 260, h: 80, title: '下载执行客户端代码', sub: '组件逻辑与事件处理', tone: 'muted' }),
    k.box({ x: 660, y: 326, w: 240, h: 80, title: 'hydration 接管', sub: '同一份数据、绑定事件', tone: 'accent' }),
    k.arrow({ points: [[280, 366], [340, 366]] }),
    k.arrow({ points: [[600, 366], [660, 366]] }),
    k.text({ x: 170, y: 440, text: '看得到内容', size: 'label', tone: 'ok', anchor: 'middle', weight: 600 }),
    k.text({ x: 780, y: 440, text: '点得动按钮', size: 'label', tone: 'accent', anchor: 'middle', weight: 600 }),
    k.box({ x: 60, y: 490, w: 840, h: 56, title: '两边初始数据或渲染结果不一致 → 不匹配告警，客户端可能丢弃并重新渲染', tone: 'warn' }),
    k.note({ x: 40, y: 566, w: 880, h: 52, lead: '验收分两次：', text: '首屏文字出现算一次，组件定义的交互能用才算第二次。' }),
  ].join(''),
});
