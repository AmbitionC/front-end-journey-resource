export const meta = {
  name: 'frontier-anthropic-cvd-why-v1',
  article: 'knowledge/frontier/frontier-anthropic-vuln-disclosure-30-days.md',
  alt: '为什么要缩短漏洞披露期限：以前漏洞靠人找，一个人发现的漏洞，别人短期内很难再发现，所以给厂商 90 天修复，漏洞在这期间大概率还是秘密。现在 AI 找漏洞又快又多，一个模型能找到的漏洞，另一个模型也越来越可能找到，坏人可能在厂商修好前就拿去用。窗口越长，风险越大，所以 Anthropic 把期限缩短到 30 到 45 天。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 420, h: 300, label: '以前：靠人找漏洞', tone: 'muted' }));
  s.push(k.panel({ x: 500, y: 130, w: 420, h: 300, label: '现在：AI 也在找漏洞', tone: 'bad' }));
  const col = (x, tone, items) => items.forEach((t, i) => {
    s.push(k.box({ x: x + 30, y: 166 + i * 84, w: 360, h: 60, title: t[0], sub: t[1], titleSize: 'body', tone: i === 2 ? tone : 'muted', strong: i === 2 }));
    if (i < 2) s.push(k.arrow({ points: [[x + 210, 226 + i * 84], [x + 210, 250 + i * 84]], tone: i === 1 ? tone : 'line' }));
  });
  col(40, 'ok', [['安全研究员发现漏洞', '找到一个要花很多功夫'], ['别人很难短期内再找到', '修复按人的速度走'], ['给 90 天修复：够安全', '期间漏洞大概率还是秘密']]);
  col(500, 'bad', [['模型 A 找到漏洞', '一次能扫出一大批'], ['模型 B 也越来越容易找到', '「重复发现」变多'], ['90 天太长：坏人可能先用上', '所以缩到 30 到 45 天']]);
  return k.figure({
    h: 560,
    title: '为什么要缩短期限：漏洞不再能「藏」90 天',
    subtitle: '旧规则的两个前提，修复按人的速度走、别人很难再发现，都不成立了',
    body: s.join('') + k.note({ x: 40, y: 456, w: 880, h: 64, lead: '同时减负：', text: '报告附上可操作的修复建议，能给补丁就给；大量报告前先和维护者商量节奏。' }),
  });
};
