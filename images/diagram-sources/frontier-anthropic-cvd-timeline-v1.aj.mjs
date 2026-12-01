export const meta = {
  name: 'frontier-anthropic-cvd-timeline-v1',
  article: 'knowledge/frontier/frontier-anthropic-vuln-disclosure-30-days.md',
  alt: 'Anthropic 漏洞披露时间表新旧对比：旧规则下，报告漏洞后给厂商 90 天修复，30 天没回应就找第三方协调机构，补丁发布后再等 45 天公开技术细节。新规则从 2027 年 1 月 1 日起，高危和严重漏洞只给 30 天，其他漏洞 45 天；15 天没回应就升级；补丁发布后 30 天公开细节。已被利用的漏洞仍是 7 天，不变。',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 230, y: 140, text: '旧规则', size: 'heading', tone: 'muted', anchor: 'middle', weight: 600 }));
  s.push(k.text({ x: 660, y: 140, text: '新规则（2027-01-01 起报告的漏洞）', size: 'heading', tone: 'accent', anchor: 'middle', weight: 600 }));
  const rows = [
    ['修复期限', '所有漏洞 90 天', '高危和严重 30 天 · 其他 45 天', 'bad'],
    ['厂商不回应', '30 天后找第三方协调', '15 天后就升级', 'warn'],
    ['补丁发布后', '等 45 天再公开技术细节', '等 30 天公开', 'warn'],
    ['已被黑客利用', '7 天', '7 天（不变）', 'muted'],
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
    title: '漏洞披露倒计时：从 90 天砍到 30 天',
    subtitle: 'Anthropic 自己发现漏洞后报给厂商，给多少天修复、什么时候公开',
    body: s.join('') + k.note({ x: 40, y: 506, w: 880, h: 64, lead: '例外：', text: '关键基础设施、要改协议标准的漏洞，可以和厂商另商量期限。' }),
  });
};
