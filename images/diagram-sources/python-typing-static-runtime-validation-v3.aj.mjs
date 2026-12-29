export const meta = {
  name: 'python-typing-static-runtime-validation-v3',
  article: 'knowledge/data/python/python-typing.md',
  alt: 'Python 类型注解的两条用途。开发时：在函数上写类型注解，静态检查器 mypy 或 pyright 不运行代码就能分析，在编辑器和 CI 里提前报错。运行时：外部 JSON 这类请求体或配置类型未知，交给 Pydantic 按注解校验，必要时做类型转换，失败抛出 ValidationError；通过后得到合法模型，在已校验且未被无校验修改的范围内可信；最后用 model_dump 得字典或 model_dump_json 得 JSON 文本。注解本身在运行时不检查任何东西，函数收到错误类型照样执行，只有校验库会去读注解。做法是在系统边界校验，内部信任类型',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 880, h: 140, label: '开发时：静态检查' }));
  [['类型注解', 'def f(x: int) -> str\n写给工具和人看', 'info'], ['静态检查器', 'mypy / pyright\n不运行代码', 'accent'], ['运行前报错', '在编辑器和 CI 里\n提前发现', 'ok']].forEach(([t, sub, tone], i) => {
    const x = 56 + i * 288;
    s.push(k.box({ x, y: 172, w: 272, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 2) s.push(k.arrow({ points: [[x + 272, 214], [x + 288, 214]] }));
  });
  s.push(k.panel({ x: 40, y: 300, w: 880, h: 168, label: '运行时：边界校验' }));
  [['外部 JSON', '请求体 / 配置\n类型未知', 'muted'], ['Pydantic 校验', '按注解检查\n必要时转换\n失败抛 ValidationError', 'warn'], ['合法模型', '已校验字段\n防未校验修改', 'ok'], ['序列化', 'model_dump → dict\nmodel_dump_json\n→ JSON 文本', 'info']].forEach(([t, sub, tone], i) => {
    const x = 56 + i * 216;
    s.push(k.box({ x, y: 342, w: 200, h: 112, title: t, sub, titleSize: 'label', tone, strong: i === 1 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 200, 398], [x + 216, 398]] }));
  });
  [['注解不会自己检查', '函数收到错误类型照样执行\n只有校验库会去读注解', 'warn'], ['边界校验，内部信任', '进系统时校验一次\n内部代码靠静态检查', 'ok']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 498, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 720,
    title: 'Python 类型：静态检查和运行时校验',
    subtitle: '同一套注解，两类工具在不同时间读它',
    body: s.join('') + k.note({ x: 40, y: 612, w: 880, h: 64, lead: '区分：', text: 'mypy 防的是自己写错，Pydantic 防的是外部数据不对。' }),
  });
};
