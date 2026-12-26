export const meta = {
  name: 'frontier-anthropic-cvd-timeline-v2',
  article: 'knowledge/frontier/frontier-anthropic-vuln-disclosure-30-days.md',
  alt: "Anthropic 作为报告方的默认披露时间表。2027 年 1 月 1 日起的新报告：从报告开始，高危和严重漏洞默认首次披露窗口 30 天，其他 45 天，补丁先发布通常可提前；未回应 15 天寻求外部协调而非当天公开，完整技术细节通常从补丁可用起等 30 天。已被利用默认 7 天不变；允许例外和商议，不是全球法规或厂商强制修复期限。",
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 230, y: 140, text: '旧规则', size: 'heading', tone: 'muted', anchor: 'middle', weight: 600 }));
  s.push(k.text({ x: 660, y: 140, text: '新规则（2027-01-01 起报告的漏洞）', size: 'heading', tone: 'accent', anchor: 'middle', weight: 600 }));
  const rows = [
    ['首次披露', '默认 90 天', '高危和严重 30 天 · 其他 45 天', 'bad'],
    ['未回应', '30 天后寻求协调', '15 天寻求外部协调，不等于公开', 'warn'],
    ['补丁可用', '通常等 45 天公布细节', '通常再等 30 天公布完整技术细节', 'warn'],
    ['正被利用', '7 天', '默认 7 天（不变）', 'muted'],
  ];
  rows.forEach(([label, a, b, tone], i) => {
    const y = 160 + i * 84;
    s.push(k.text({ x: 40, y: y + 42, text: label, size: 'body', tone: 'sec', weight: 600 }));
    s.push(k.box({ x: 170, y, w: 240, h: 64, title: a, titleSize: 'label', tone: 'muted' }));
    s.push(k.arrow({ points: [[410, y + 32], [450, y + 32]], tone: tone === 'muted' ? 'line' : tone }));
    s.push(k.box({ x: 450, y, w: 470, h: 64, title: b, titleSize: 'body', tone: tone === 'muted' ? 'muted' : 'accent', strong: tone !== 'muted' }));
  });
  return k.figure({
    h: 600,
    title: 'Anthropic 默认漏洞披露窗口缩短',
    subtitle: '限其报告方政策；补丁先可用则通常提前首次披露，完整细节另计。',
    body: s.join('') + k.note({ x: 40, y: 506, w: 880, h: 64, lead: '例外：', text: '可按复杂程度另商期限，亦有延期例外；不是厂商法定修复时限。' }),
  });
};
