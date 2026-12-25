export const meta={name:'domino-tiling-recurrence-v1',article:'knowledge/data-structure/algorithm/algorithm-loop.md',alt:'铺满二乘 n 地板时，最左侧要么竖放一块砖留下二乘 n减一，要么横放两块砖留下二乘 n减二；两类互斥且穷尽，所以方案数相加。'};
export default k=>k.figure({h:570,title:'2×n 铺地：最左侧只有两类完整情况',subtitle:'相同 2×1 砖允许旋转；无障碍、不重叠、不留空；示意 n ≥ 3',body:[
k.text({x:40,y:145,text:'竖放一块：占 1 列',size:'heading',tone:'accent'}),
k.box({x:40,y:175,w:70,h:130,title:'竖砖',tone:'accent'}),
k.box({x:120,y:175,w:300,h:130,title:'剩余 2×(n−1)',sub:'f(n−1) 种'}),
k.text({x:510,y:145,text:'横放两块：占 2 列',size:'heading',tone:'info'}),
k.box({x:510,y:175,w:130,h:60,title:'横砖',tone:'info'}),k.box({x:510,y:245,w:130,h:60,title:'横砖',tone:'info'}),
k.box({x:650,y:175,w:270,h:130,title:'剩余 2×(n−2)',sub:'f(n−2) 种'}),
k.arrow({points:[[230,305],[230,365],[380,365],[380,405]],tone:'accent'}),
k.arrow({points:[[720,305],[720,365],[580,365],[580,405]],tone:'info'}),
k.box({x:260,y:405,w:440,h:65,title:'f(n) = f(n−1) + f(n−2)',sub:'两类互斥，且覆盖所有方案',tone:'accent'}),
k.note({x:40,y:500,w:880,h:45,text:'边界 f(0)=1，f(1)=1；逐项推到 f(10)=89。'})].join('')});
