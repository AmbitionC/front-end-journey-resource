export const meta = {
 name:'agent-memory-lifecycle-gate-v1',article:'knowledge/llm/agent/agent-memory.md',
 alt:'输入先提取元数据和可选索引表示，再按临时任务、情景事件或可复用知识路由。任何持久写入，包括直接事件/知识与工作记忆整合候选，都经过同一授权、事实与保留政策校验；校验通过才写情景或语义存储。情景可经审核整合为语义知识。查询先限权得到候选，核对后装入使用；过期清理覆盖工作、情景、语义以及其派生索引。'
};
export default k=>k.figure({h:720,title:'记忆生命周期：不同路由，共用持久写入门槛',subtitle:'整合候选、直接写入及从情景知识提炼的事实都要校验',body:[
 k.box({x:40,y:110,w:180,h:70,title:'输入',sub:'提取元数据',tone:'accent',titleSize:'body'}),
 k.arrow({points:[[220,145],[272,145]],tone:'accent'}),
 k.box({x:276,y:110,w:236,h:70,title:'编码与可选索引',sub:'文本/键值/向量',titleSize:'body'}),
 k.arrow({points:[[512,145],[564,145]],tone:'accent'}),
 k.box({x:568,y:110,w:352,h:70,title:'按用途路由',sub:'临时任务 / 事件 / 可复用知识',titleSize:'body'}),
 k.arrow({points:[[670,180],[670,210],[170,210],[170,236]],label:'临时任务',labelAt:[350,202]}),
 k.arrow({points:[[790,180],[790,236]],tone:'warn',label:'事件 / 知识',labelAt:[805,210],labelAnchor:'start'}),
 k.box({x:40,y:240,w:260,h:86,title:'工作记忆',sub:'同任务状态、TTL',titleSize:'body'}),
 k.arrow({points:[[300,283],[490,283]],tone:'warn',label:'整合候选',labelAt:[392,270]}),
 k.box({x:494,y:240,w:426,h:86,title:'持久写入门槛',sub:'授权 / 事实 / 保留政策，拒绝则丢弃',tone:'warn',titleSize:'body'}),
 k.arrow({points:[[610,326],[610,362],[455,362],[455,386]],tone:'ok',label:'通过',labelAt:[545,353]}),
 k.arrow({points:[[804,326],[804,386]],tone:'ok'}),
 k.box({x:340,y:390,w:230,h:76,title:'情景记忆',sub:'经历、时间、可选索引',tone:'ok',titleSize:'body'}),
 k.box({x:690,y:390,w:230,h:76,title:'语义记忆',sub:'事实、偏好、按需索引',tone:'ok',titleSize:'body'}),
 k.arrow({points:[[570,428],[686,428]],tone:'warn',label:'校验后抽象',labelAt:[628,415]}),
 k.arrow({points:[[455,466],[455,500],[472,500],[472,520]],tone:'accent'}),
 k.arrow({points:[[805,466],[805,500],[650,500],[650,520]],tone:'accent'}),
 k.box({x:340,y:524,w:440,h:74,title:'按权限检索 → 候选再核',sub:'查版本与来源，必要时装入上下文',tone:'accent',titleSize:'body'}),
 k.note({x:40,y:635,w:880,h:62,lead:'所有存储都有遗忘策略：',text:'工作记忆、情景和语义记录均按有效期与授权清理，派生索引和缓存也需一致处理。'})
].join('')});
