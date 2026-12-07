export const meta = {
  name: 'frontier-deepmind-literature-provenance-citation-v1',
  article: 'knowledge/frontier/frontier-deepmind-literature-provenance.md',
  alt: 'Citation Checker 分两层查参考文献。第一层查这篇文献存不存在：拿每条参考文献去 CrossRef、OpenAlex 和网页搜索里找最接近的条目。在 17 篇论文、969 条参考文献的测试里，精确率 90.2%、召回率 70.1%。第二层查引用对不对：下载被引论文的公开全文，看它是否真支持作者写的那句话；这一步精确率 95.1%、召回率 76.2%。查不出结论的标成「无法判断」，交给人看。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 140, w: 400, h: 76, title: '第一层：这篇文献存在吗？', titleSize: 'heading', sub: '去 CrossRef、OpenAlex、网页搜索里比对', tone: 'info', strong: true }));
  s.push(k.box({ x: 520, y: 140, w: 400, h: 76, title: '第二层：它真支持这句话吗？', titleSize: 'heading', sub: '下载被引论文全文，逐句找证据', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[440, 178], [520, 178]] }));

  s.push(k.barChart({ x: 40, y: 270, w: 400, h: 150, max: 100, gap: 60, bars: [
    { label: '精确率（报得准）', value: 90.2, tone: 'ok', valueLabel: '90.2%' },
    { label: '召回率（抓得全）', value: 70.1, tone: 'info', valueLabel: '70.1%' },
  ] }));
  s.push(k.barChart({ x: 520, y: 270, w: 400, h: 150, max: 100, gap: 60, bars: [
    { label: '精确率（报得准）', value: 95.1, tone: 'ok', valueLabel: '95.1%' },
    { label: '召回率（抓得全）', value: 76.2, tone: 'info', valueLabel: '76.2%' },
  ] }));
  s.push(k.text({ x: 40, y: 470, text: '测试：17 篇论文，969 条参考文献', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 520, y: 470, text: '查不出结论的标「无法判断」，交给人', size: 'label', tone: 'sec' }));

  return k.figure({
    h: 600,
    title: '参考文献分两层查',
    subtitle: 'Citation Checker：先查有没有这篇，再查它说没说过',
    body: s.join('') + k.note({ x: 40, y: 500, w: 880, h: 56, lead: '读法：', text: '报得准，但会漏一些，所以定位是帮人筛，不是替人判。' }),
  });
};
