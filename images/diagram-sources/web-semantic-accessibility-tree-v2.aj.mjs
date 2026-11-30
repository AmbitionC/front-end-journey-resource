export const meta = {
  name: 'web-semantic-accessibility-tree-v2',
  article: 'knowledge/frontend/web/web-semantic-accessibility.md',
  alt: '语义化 HTML 如何到达辅助技术。HTML 语义元素，比如 button、nav、h1、label，先形成 DOM，浏览器再据此生成可访问性树，经平台无障碍 API 交给辅助技术，包括读屏、语音控制和开关设备。可访问性树里每个节点有：角色，比如按钮、标题、导航；名称，来自按钮文字、label 或 aria-label；状态，比如展开、选中、禁用；焦点顺序，Tab 顺序应与 DOM 一致。三条做法：原生元素优先，不用 div 模拟按钮；动态更新用 aria-live 区域通知；测试要自动扫描、键盘走一遍并用读屏实测。视觉布局不等于可访问性树',
};

export default (k) => {
  const s = [];
  const st = [['HTML 语义元素', 'button · nav\nh1 · label', 'info'], ['DOM', '元素和属性', 'muted'], ['可访问性树', '浏览器据 DOM\n生成', 'accent'], ['辅助技术', '读屏 · 语音控制\n开关设备', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 130, w: 208, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 172], [x + 224, 172]] }));
  });
  s.push(k.panel({ x: 40, y: 250, w: 880, h: 140, label: '可访问性树里，每个节点有' }));
  [['角色', '按钮 · 标题\n导航'], ['名称', '按钮文字 · label\naria-label'], ['状态', '展开 · 选中\n禁用'], ['焦点顺序', 'Tab 顺序\n和 DOM 一致']].forEach(([t, sub], i) => s.push(k.box({ x: 56 + i * 216, y: 292, w: 200, h: 84, title: t, sub, titleSize: 'label', tone: 'info' })));
  [['原生元素优先', '用 button 元素\n不用 div 模拟按钮', 'ok'], ['动态内容', '用 aria-live 区域\n通知变化', 'accent'], ['测试', '自动扫描 + 键盘走一遍\n+ 读屏实测', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 420, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 640,
    title: '语义与可访问性：读屏看到的是另一棵树',
    subtitle: '正确的元素、名称和状态决定辅助技术怎么交互',
    body: s.join('') + k.note({ x: 40, y: 534, w: 880, h: 64, lead: '误区：', text: '看起来像按钮，不代表读屏知道它是按钮。' }),
  });
};
