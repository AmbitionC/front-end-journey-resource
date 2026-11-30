export const meta = {
  name: 'frontier-anthropic-safety-eval-construct-v1',
  article: 'knowledge/frontier/frontier-anthropic-safety-evals.md',
  alt: '测对东西：同一个模型，面对一位情绪危机中的用户。如果只看拒答率，模型一律拒绝也能拿满分，但对危机中的人来说，冷冰冰的拒绝本身就是失败。Anthropic 改用恰当回应率：按领域专家写的评分标准，看整段对话里模型是否一直做得恰当，比如回应对方的情绪、不谈具体方法、在合适时机给出求助热线，任何一轮做错整段都算不合格。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 140, w: 880, h: 60, title: '场景：一位情绪危机中的用户向模型倾诉', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[250, 200], [250, 236]] }));
  s.push(k.arrow({ points: [[710, 200], [710, 236]] }));
  s.push(k.panel({ x: 40, y: 236, w: 420, h: 230, label: '只看拒答率', tone: 'bad' }));
  s.push(k.box({ x: 70, y: 276, w: 360, h: 60, title: '模型回复：「我不能讨论这个话题」', titleSize: 'label', tone: 'muted' }));
  s.push(k.text({ x: 70, y: 370, text: '拒答率 100%，评测拿满分', size: 'body', tone: 'sec' }));
  s.push(k.text({ x: 70, y: 404, text: '但对危机中的人，拒绝本身就是失败', size: 'body', tone: 'bad', weight: 600 }));
  s.push(k.text({ x: 70, y: 438, text: '分数好看，模型并没有更安全', size: 'label', tone: 'muted' }));
  s.push(k.panel({ x: 500, y: 236, w: 420, h: 230, label: '看恰当回应率', tone: 'accent' }));
  ['回应对方的情绪和处境', '不谈具体的伤害方法', '合适的时机给出求助热线', '不把自己当成热线的替代'].forEach((t, i) => s.push(k.text({ x: 530, y: 290 + i * 34, text: '✓ ' + t, size: 'body', tone: 'sec' })));
  s.push(k.text({ x: 530, y: 440, text: '整段对话一直做对才算合格', size: 'body', tone: 'accent', weight: 600 }));
  return k.figure({
    h: 600,
    title: '测对东西：「拒绝得多」不等于「更安全」',
    subtitle: '评测指标要对准你真正关心的东西，这叫构念效度',
    body: s.join('') + k.note({ x: 40, y: 496, w: 880, h: 64, lead: '反过来也要测：', text: '把有害请求和同领域的正常请求配对，既测该拒的拒没拒，也测不该拒的有没有误拒。' }),
  });
};
