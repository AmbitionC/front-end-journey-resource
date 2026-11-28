export const meta = {
  name: 'redis-cache-lfu-estimate-v1',
  article: 'knowledge/backend/database/redis-cache.md',
  alt: 'Redis 7.2.7 LFU复用24位元数据，按时间衰减频率分值，再概率递增；淘汰时在抽样候选中比较估计分值，而非精确访问次数',
};
export default k => k.figure({
  h: 620,
  title: 'Redis LFU 保存估计分值，不保存精确次数',
  subtitle: '固定实现：Redis 7.2.7；分值初始为 5，上限为 255',
  body: [
    k.box({x:40,y:118,w:500,h:66,title:'16 位时间信息',sub:'复用对象已有 24 位 lru 字段',tone:'info'}),
    k.box({x:560,y:118,w:360,h:66,title:'8 位频率分值 c',sub:'分值不是访问次数',tone:'accent'}),
    k.box({x:40,y:228,w:240,h:86,title:'计算时间衰减',sub:'减去已过周期数\n最低为 0',tone:'info'}),
    k.box({x:360,y:228,w:240,h:86,title:'访问时概率递增',sub:'分值越高越难增加\n到 255 不再增加',tone:'accent'}),
    k.box({x:680,y:228,w:240,h:86,title:'记录本次元数据',sub:'时间与分值\n依访问路径更新',tone:'accent'}),
    k.arrow({points:[[280,271],[356,271]]}),
    k.arrow({points:[[600,271],[676,271]]}),
    k.panel({x:40,y:356,w:880,h:120,label:'淘汰选择：不遍历排序全库'}),
    k.text({x:70,y:418,text:'抽样候选 → 计算衰减后的估计分值 → 比较并选择牺牲对象',size:'body'}),
    k.text({x:70,y:455,text:'调整采样、概率因子与衰减速度，要实测命中率、CPU 和延迟',size:'label',tone:'muted'}),
    k.note({x:40,y:516,w:880,lead:'边界：',text:'近似热度用于淘汰决策；计费或审计不能把这个分值当精确计数。'}),
  ].join(''),
});
