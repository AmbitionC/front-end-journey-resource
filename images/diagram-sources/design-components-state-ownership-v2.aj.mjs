export const meta = {
  name: 'design-components-state-ownership-v2',
  article: 'knowledge/fe/design/design-components.md',
  alt: '可复用组件的状态所有权。表单父组件是状态所有者，value 只存在这一处，负责校验和持久化；props 向下传给子组件：日期范围选择器是受控组件，接收 value 和 onChange，自己不另存一份；摘要预览只读展示 props。用户操作通过事件（onChange）向上交给所有者更新。Context 用来传 theme、locale 这类深层共享的值，不当全局 store。三种模式：受控组件用 value 加 onChange，父级能校验和协调；非受控组件用 defaultValue 内部自管，用起来简单；children 和 slots 让父级决定内容结构，组合优于不断加 prop。单一所有者：同一份状态只存一处，两处各存一份迟早不同步',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 300, y: 120, w: 360, h: 84, title: 'Form（状态所有者）', sub: 'value 只存在这一处\n负责校验 · 持久化', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.box({ x: 700, y: 120, w: 220, h: 84, title: 'Context', sub: 'theme · locale\n不当全局 store', titleSize: 'label', tone: 'muted', dashed: true }));
  s.push(k.box({ x: 120, y: 290, w: 280, h: 84, title: 'DateRangePicker（受控）', sub: 'value + onChange\n自己不另存一份', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 560, y: 290, w: 280, h: 84, title: '摘要预览', sub: '只读展示 props', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[340, 204], [340, 290]] }));
  s.push(k.arrow({ points: [[600, 204], [600, 290]] }));
  s.push(k.arrow({ points: [[220, 290], [220, 162], [300, 162]], tone: 'ok', dashed: true }));
  s.push(k.text({ x: 352, y: 252, text: 'props 向下', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 612, y: 252, text: 'props 向下', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 40, y: 252, text: '事件向上', size: 'label', tone: 'ok' }));
  [['受控', 'value + onChange\n父级能校验和协调', 'info'], ['非受控', 'defaultValue\n内部自管，用着简单', 'muted'], ['children / slots', '父级决定内容结构\n组合优于加 prop', 'accent']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 410, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 630,
    title: '可复用组件：状态只有一个主人，props 向下、事件向上',
    subtitle: '组件定义的是职责、状态所有权和公开语义，不只是拆文件',
    body: s.join('') + k.note({ x: 40, y: 526, w: 880, h: 64, lead: '单一所有者：', text: '同一份状态只存一处，两处各存一份迟早不同步。' }),
  });
};
