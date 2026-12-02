export const meta = {
 name: 'algorithm-stack-queue-window-max-v1',
 article: 'knowledge/cs/algorithm/algorithm-stack-queue.md',
 alt: '数组3、1、2、4，窗口长度3；处理下标3的新值4前，候选为0:3与2:2；先让0:3过期，再从尾淘汰2:2，加入3:4后输出最大值4。',
};
export default (k) => k.figure({
 h: 650,
 title: '窗口最大值：先过期，再淘汰，最后入队',
 subtitle: '输入 [3, 1, 2, 4]，k = 3；框内格式为「下标 : 值」，队头在左',
 body: [
  k.box({x:40,y:130,w:260,h:80,title:'原窗口 [3, 1, 2]',sub:'范围 [0, 2]，最大值 3',titleSize:'body',tone:'info'}),
  k.box({x:350,y:130,w:300,h:80,title:'候选 [0:3, 2:2]',sub:'下标递增、值递减',titleSize:'body',tone:'accent'}),
  k.arrow({points:[[300,170],[345,170]],tone:'muted'}),
  k.text({x:690,y:153,text:'新元素 3:4\n新窗口范围 [1, 3]',size:'label',tone:'muted'}),
  k.arrow({points:[[500,210],[500,255]],tone:'accent'}),
  k.box({x:350,y:260,w:300,h:70,title:'先过期：[2:2]',sub:'0 < 新左边界 1，移除队头',titleSize:'body',tone:'warn'}),
  k.arrow({points:[[500,330],[500,370]],tone:'accent'}),
  k.box({x:350,y:375,w:300,h:70,title:'再淘汰：[]',sub:'旧值 2 ≤ 新值 4，移除队尾',titleSize:'body',tone:'warn'}),
  k.arrow({points:[[500,445],[500,485]],tone:'accent'}),
  k.box({x:350,y:490,w:300,h:70,title:'入队：[3:4]',sub:'新窗口 [1, 2, 4]，输出 4',titleSize:'body',tone:'accent'}),
  k.note({x:40,y:595,w:880,h:40,lead:'不变量',text:'新值更大且更晚过期，被其淘汰的旧值不再贡献未来窗口的最大值。'}),
 ].join(''),
});
