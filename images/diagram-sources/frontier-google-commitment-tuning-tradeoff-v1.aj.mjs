export const meta = {
  name: 'frontier-google-commitment-tuning-tradeoff-v1',
  article: 'knowledge/frontier/frontier-google-commitment-tuning.md',
  alt: '两组实验。冷启动：没有提示词的 Qwen 3 0.6B 一开始答对概率不到一亿分之一，普通 GRPO 在三个模型、三个数据集上准确率全是 0；承诺调优 q 不超过 0.5 也起不来，q 到 0.75 及以上在三个数据集上都能起步。错标签：把 FinQA 两成答案换成错的，q 等于 1 时单次答对率相对下降 29%（21.9 到 15.6），q 等于 0.75 时任何指标最多只降 3%。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 140, w: 420, h: 260, label: '冷启动：一开始几乎全答错', tone: 'info' }));
  [['普通 GRPO', '准确率一直是 0', 'bad'], ['q ≤ 0.5', '起不来', 'bad'], ['q ≥ 0.75', '三个数据集都起来了', 'ok']].forEach(([a, b, tone], i) => {
    const y = 206 + i * 56;
    s.push(k.text({ x: 64, y, text: a, size: 'body', weight: 700 }));
    s.push(k.text({ x: 436, y, text: b, size: 'body', tone, anchor: 'end' }));
  });
  s.push(k.text({ x: 64, y: 380, text: 'Qwen 3 0.6B，起始答对概率 ≤ 一亿分之一', size: 'label', tone: 'sec' }));

  const bars = [
    { label: 'q = 1', value: 29, tone: 'bad', valueLabel: '降 29%' },
    { label: 'q = 0.75', value: 3, tone: 'ok', valueLabel: '最多降 3%' },
  ];
  s.push(k.text({ x: 520, y: 150, text: '错标签：两成答案被换成错的', size: 'label', tone: 'sec' }));
  s.push(k.barChart({ x: 520, y: 170, w: 400, h: 180, bars, max: 35, gap: 60 }));
  s.push(k.text({ x: 520, y: 412, text: '（q = 1 时单次答对率 21.9 → 15.6）', size: 'label', tone: 'sec' }));

  return k.figure({
    h: 560,
    title: '拧到哪儿，得看你怕什么',
    subtitle: '起步要靠右，抗错标签要靠左',
    body: s.join('') + k.note({ x: 40, y: 440, w: 880, h: 64, lead: '折中：', text: 'q = 0.75 在小模型上既能起步，又几乎不受错标签影响。' }),
  });
};
