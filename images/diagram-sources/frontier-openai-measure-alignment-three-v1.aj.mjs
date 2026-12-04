export const meta = {
  name: 'frontier-openai-measure-alignment-three-v1',
  article: 'knowledge/frontier/frontier-openai-measure-alignment.md',
  alt: 'OpenAI 用三种方法衡量模型是否守规矩。静态考试：固定题库跨代比较，能复现问题、验证修复，但模型会看出自己在考试，也只能测已知的问题。上线中观察：训练监控、内部使用监控、部署模拟，能看到真实任务里的意外，但罕见问题要观察很久，拦截措施会掩盖模型本来会做什么。对抗找茬：审计 Agent 带着大量算力改任务改环境，专找严重问题，但找到一次不代表线上常发生。三种证据合在一起，比任何一种单独看都更可信。',
};

export default (k) => {
  const s = [];
  const cols = [
    ['① 静态考试', '固定题库，每代模型都考一遍', 'info', ['能跨代比较、复现问题', '会被看出是在考试', '只能测已知的问题']],
    ['② 上线中观察', '训练监控 · 内部使用 · 部署模拟', 'accent', ['能看到真实任务里的意外', '罕见问题要盯很久', '拦截会掩盖它本来想做啥']],
    ['③ 专门找茬', '审计 Agent 改任务、改环境去诱导', 'warn', ['能挖出严重的新问题', '找到一次≠线上常发生', '取决于方法和算力']],
  ];
  cols.forEach(([t, sub, tone, rows], i) => {
    const x = 40 + i * 300;
    s.push(k.box({ x, y: 136, w: 280, h: 72, title: t, titleSize: 'heading', sub, tone, strong: true }));
    s.push(k.panel({ x, y: 228, w: 280, h: 160, tone: 'muted' }));
    rows.forEach((r, j) => {
      const ok = j === 0;
      s.push(k.text({ x: x + 20, y: 272 + j * 44, text: (ok ? '＋ ' : '－ ') + r, size: 'label', tone: ok ? 'ok' : 'sec' }));
    });
  });
  return k.figure({
    h: 540,
    title: '怎么判断一个模型守不守规矩',
    subtitle: 'OpenAI 的三种测法，各有盲区',
    body: s.join('') + k.note({ x: 40, y: 412, w: 880, h: 64, lead: '结论：', text: '三种证据合在一起看，比任何一种单独看都更可信。' }),
  });
};
