export const meta = {
  name: 'python-object-model-attribute-lookup-v3',
  article: 'knowledge/data/python/python-oop.md',
  alt: 'Python 默认 obj.attr 查找（未自定义 __getattribute__）：先沿类型 MRO 找到同名类属性；若为可读取的数据描述符（定义 __set__ 或 __delete__，并实现 __get__），比如 property；第二步，实例自己的 __dict__；第三步，非数据描述符和类属性，比如普通方法；第四步，前面都没找到才调用 __getattr__；最后抛出 AttributeError。MRO 是 C3 线性化的结果：class D(B, C) 的查找顺序是 D、B、C、A、object，共同基类 A 排在两个父类之后。另外两条：组合优于继承，持有对象再委托；可变类属性未被实例覆盖时可能被多个实例共享',
};

export default (k) => {
  const s = [];
  const st = [['1 数据描述符', '可读且可设/删\n如 property', 'warn'], ['2 实例 __dict__', '对象自己\n存的属性', 'ok'], ['3 类属性', '普通方法\n非数据描述符', 'info'], ['4 __getattr__', '默认查找失败\n且钩子存在', 'accent'], ['AttributeError', '还是没有\n就报错', 'muted']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.panel({ x: 40, y: 250, w: 880, h: 124, label: 'MRO：class D(B, C) 的查找顺序（C3 线性化）' }));
  [['D', '子类自己'], ['B', '第一个父类'], ['C', '第二个父类'], ['A', '共同基类'], ['object', '最后']].forEach(([t, sub], i) => {
    const x = 56 + i * 172;
    s.push(k.box({ x, y: 296, w: 152, h: 58, title: t, sub, titleSize: 'label', tone: i === 3 ? 'accent' : 'muted' }));
    if (i < 4) s.push(k.arrow({ points: [[x + 152, 325], [x + 172, 325]] }));
  });
  [['组合优于继承', '持有对象再委托\n而不是层层继承', 'ok'], ['类属性 vs 实例属性', '可变的类属性\n会被所有实例共享', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 404, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 620,
    title: 'Python 属性查找：obj.attr 按什么顺序找',
    subtitle: '方法、property、实例属性都走同一套规则',
    body: s.join('') + k.note({ x: 40, y: 518, w: 880, h: 64, lead: '记住：', text: '数据描述符优先于实例 __dict__，所以 property 不会被实例属性覆盖。' }),
  });
};
