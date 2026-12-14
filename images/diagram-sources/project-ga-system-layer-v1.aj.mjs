export const meta = {
  name: 'project-ga-system-layer-v1',
  article: 'project/general-agent/ga-system.md',
  alt: '系统层：Agent 内核通过工具摸到真实系统。左边三类新工具：持久终端（cd 和环境变量跨命令保留、不许离开项目目录）、代码智能（文件大纲、找定义、找引用）、浏览器（页面文字加编号的可操作元素、页面内容当不可信）。中间是执行后端接口，命令可以在本机、Docker 容器（断网、限资源、只挂项目目录）或远程沙箱里执行。右边是能改文件的子 Agent：每人一份项目副本并行干活，按文件指纹算出改动，主 Agent 过权限校验后合并，期间项目里被改过的文件算冲突不合。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 380, y: 140, w: 200, h: 58, title: 'Agent 内核', sub: '执行循环 · 权限校验', titleSize: 'body', tone: 'muted' }));

  // 左：三类工具
  const TOOLS = [
    ['持久终端', 'cd · export 跨命令保留'],
    ['代码智能', '大纲 · 找定义 · 找引用'],
    ['浏览器', '编号的可操作元素'],
  ];
  const ly = [250, 330, 410];
  TOOLS.forEach(([t, sub], i) => {
    s.push(k.box({ x: 40, y: ly[i], w: 240, h: 58, title: t, sub, titleSize: 'body', tone: 'warn' }));
  });
  s.push(k.arrow({ points: [[380, 169], [160, 169], [160, 248]], tone: 'warn' }));
  s.push(k.text({ x: 168, y: 160, text: '新工具', size: 'note', tone: 'warn' }));

  // 中：执行后端
  s.push(k.arrow({ points: [[480, 198], [480, 248]] }));
  s.push(k.text({ x: 488, y: 228, text: 'run_command', size: 'note', tone: 'muted' }));
  s.push(k.box({ x: 360, y: 250, w: 240, h: 58, title: '执行后端（一个接口）', sub: '工具和内核不知道命令在哪跑', titleSize: 'body', tone: 'info' }));
  const BACK = [['本机', '直接跑', 'muted'], ['Docker 容器', '断网 · 限资源 · 只挂项目目录', 'warn'], ['远程沙箱', '在线试用用的就是它', 'muted']];
  BACK.forEach(([t, sub, tone], i) => {
    s.push(k.box({ x: 360, y: 330 + i * 66, w: 240, h: 58, title: t, sub, titleSize: 'body', tone }));
  });
  s.push(k.arrow({ points: [[480, 308], [480, 328]], tone: 'info' }));

  // 右：能改文件的子 Agent
  s.push(k.arrow({ points: [[580, 169], [800, 169], [800, 248]], tone: 'warn' }));
  s.push(k.text({ x: 792, y: 160, text: 'spawn_worker', size: 'note', tone: 'warn', anchor: 'end' }));
  s.push(k.box({ x: 680, y: 250, w: 240, h: 58, title: '子 Agent 甲 · 乙 · 丙', sub: '每人一份项目副本，并行', titleSize: 'body', tone: 'warn' }));
  s.push(k.arrow({ points: [[800, 308], [800, 328]], tone: 'warn' }));
  s.push(k.box({ x: 680, y: 330, w: 240, h: 58, title: '按文件指纹算改动', sub: '改了 · 加了 · 删了', titleSize: 'body', tone: 'warn' }));
  s.push(k.arrow({ points: [[800, 388], [800, 408]], tone: 'info' }));
  s.push(k.box({ x: 680, y: 410, w: 240, h: 58, title: '合并（过权限校验）', sub: '期间被改过的文件算冲突', titleSize: 'body', tone: 'info' }));

  return k.figure({
    h: 640,
    title: '系统层：摸得到终端、代码、浏览器，也关得住',
    subtitle: '橙色是这一批新做的，蓝色是检查和接口，灰色是原有部分',
    body: s.join('') + k.note({ x: 40, y: 550, w: 880, h: 52, lead: '都是外挂：', text: '工具、执行后端、子 Agent 池都接在执行循环外面，执行循环一行没改。' }),
  });
};
