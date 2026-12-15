export const meta = {
  name: 'project-ga-apps-v1',
  article: 'project/general-agent/ga-apps.md',
  alt: '应用层：同一个内核（build_coding_agent 装配出来的 Agent）接六个入口。原有三个：终端（交互和无头）、本地网页工作台、网站在线试用。新做三个：Python SDK（你自己的程序里 async for 拿事件）、编辑器接入（ACP 协议，编辑器把它当子进程，在标准输入输出上说 JSON-RPC，确认弹窗由编辑器出）、桌面托盘（后台跑工作台，任务结束弹系统通知）。工作台还加了多 Agent 泳道和时间线。各入口的区别只在事件怎么显示、权限怎么确认、命令在哪执行。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 340, y: 270, w: 280, h: 70, title: '同一个内核', sub: 'build_coding_agent 装配', titleSize: 'body', tone: 'muted' }));
  const OLD = [['终端', '交互 · 无头'], ['本地网页工作台', '加了泳道和时间线'], ['网站在线试用', '已换成新内核']];
  const NEW = [['Python SDK', 'async for 拿事件'], ['编辑器接入（ACP）', 'JSON-RPC · 编辑器弹确认'], ['桌面托盘', '后台跑 · 结束弹通知']];
  OLD.forEach(([t, sub], i) => {
    const y = 160 + i * 100;
    s.push(k.box({ x: 40, y, w: 230, h: 58, title: t, sub, titleSize: 'body', tone: i === 1 ? 'info' : 'muted' }));
    s.push(k.arrow({ points: [[270, y + 29], [338, 305]], tone: 'muted' }));
  });
  NEW.forEach(([t, sub], i) => {
    const y = 160 + i * 100;
    s.push(k.box({ x: 690, y, w: 230, h: 58, title: t, sub, titleSize: 'body', tone: 'warn' }));
    s.push(k.arrow({ points: [[688, y + 29], [622, 305]], tone: 'warn' }));
  });
  return k.figure({
    h: 560,
    title: '应用层：一个内核，六个入口',
    subtitle: '橙色是这一批新做的，蓝色是升级的，灰色是原有的',
    body: s.join('') + k.note({ x: 40, y: 460, w: 880, h: 52, lead: '区别只在三处：', text: '事件怎么显示、需要确认时问谁、命令在哪执行。执行循环一行没为它们改。' }),
  });
};
