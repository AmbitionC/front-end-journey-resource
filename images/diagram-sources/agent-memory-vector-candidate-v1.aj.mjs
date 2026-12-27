export const meta = {
 name:'agent-memory-vector-candidate-v1',article:'knowledge/llm/agent/agent-memory.md',
 alt:'存储阶段：Agent 对已校验且获准写入的记录生成向量，再将向量和元数据写入可选索引。检索阶段：先限权，再把用户问题编码为查询向量，索引只返回候选记录及相似度。候选需再核授权、版本和来源才能用于上下文；相似度不是事实正确性的证明。'
};
export default k=>k.figure({h:650,title:'向量检索返回候选，而不是已经验证的事实',subtitle:'查询与索引须使用兼容向量空间；向量和分值仅作机制示意',body:[
 k.panel({x:40,y:112,w:880,h:206,label:'存储阶段'}),
 k.box({x:60,y:154,w:250,h:84,title:'Agent：获准记录',sub:'张三是 Python 开发者',tone:'accent',titleSize:'body'}),
 k.arrow({points:[[310,196],[354,196]],tone:'accent'}),
 k.box({x:358,y:154,w:244,h:84,title:'Embedder：生成向量',sub:'[0.12, -0.34, 0.87, …]',titleSize:'body'}),
 k.arrow({points:[[602,196],[646,196]],tone:'ok'}),
 k.box({x:650,y:154,w:250,h:84,title:'可选向量索引',sub:'upsert(vector, metadata)',tone:'ok',titleSize:'body'}),
 k.text({x:60,y:282,text:'先核授权、事实、来源与保留条件，再写入；示意向量的维度由模型决定。',size:'label',tone:'sec'}),
 k.panel({x:40,y:336,w:880,h:230,label:'检索阶段'}),
 k.box({x:60,y:380,w:250,h:84,title:'Agent：先限权',sub:'张三擅长什么？',tone:'accent',titleSize:'body'}),
 k.arrow({points:[[310,422],[354,422]],tone:'accent'}),
 k.box({x:358,y:380,w:244,h:84,title:'Embedder：查询向量',sub:'[0.11, -0.31, 0.85, …]',titleSize:'body'}),
 k.arrow({points:[[602,422],[646,422]],tone:'ok'}),
 k.box({x:650,y:380,w:250,h:84,title:'在获准范围找近邻',sub:'top_k 候选 + 分值',tone:'warn',titleSize:'body'}),
 k.arrow({points:[[775,464],[775,500],[185,500],[185,468]],tone:'accent',label:'返回候选；未核验、未注入',labelAt:[480,492]}),
 k.text({x:60,y:543,text:'来源、版本、权限和有效期另核；“开发者”一句不能直接证明熟练程度。',size:'label',tone:'sec'}),
 k.note({x:40,y:584,w:880,h:48,lead:'相似度高不等于真实：',text:'真正装入上下文前，检查证据是否与当前任务相关且有权使用。'})
].join('')});
