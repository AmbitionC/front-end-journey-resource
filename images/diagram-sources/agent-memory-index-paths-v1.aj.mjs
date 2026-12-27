export const meta = {
 name:'agent-memory-index-paths-v1', article:'knowledge/llm/agent/agent-memory.md',
 alt:'获准输入先按目的选择索引。需要语义匹配时由文本生成向量；需要明确关系时由原文抽取实体和关系，不依赖先向量化。两路分别验证授权、事实与存留策略后写入可选索引；普通键值偏好可以跳过这两路。'
};
export default k=>k.figure({h:530,title:'文本记忆的两条可选索引路径',subtitle:'实体抽取可直接使用原文，向量不是它的前置依赖',body:[
 k.box({x:40,y:200,w:170,h:80,title:'获准输入',sub:'原始文本',tone:'accent'}),
 k.arrow({points:[[210,240],[250,240],[250,158],[302,158]],tone:'accent'}),
 k.arrow({points:[[250,240],[250,318],[302,318]],tone:'accent'}),
 k.box({x:306,y:118,w:170,h:80,title:'生成嵌入',sub:'语义相似',titleSize:'body'}),
 k.box({x:306,y:278,w:170,h:80,title:'提取实体',sub:'原文→关系',titleSize:'body'}),
 k.arrow({points:[[476,158],[510,158]],tone:'accent'}),
 k.arrow({points:[[476,318],[510,318]],tone:'accent'}),
 k.box({x:514,y:118,w:170,h:80,title:'验证写入',sub:'权限·事实·保留',tone:'warn',titleSize:'body'}),
 k.box({x:514,y:278,w:170,h:80,title:'验证写入',sub:'权限·事实·保留',tone:'warn',titleSize:'body'}),
 k.arrow({points:[[684,158],[722,158]],tone:'ok'}),
 k.arrow({points:[[684,318],[722,318]],tone:'ok'}),
 k.box({x:726,y:118,w:194,h:80,title:'可选向量索引',sub:'语义检索',tone:'ok',titleSize:'body'}),
 k.box({x:726,y:278,w:194,h:80,title:'可选关系索引',sub:'实体与关系',tone:'ok',titleSize:'body'}),
 k.note({x:40,y:420,w:880,h:65,lead:'不是每条记忆都需建向量索引：',text:'键值偏好可以直接使用有权访问且版本明确的结构化记录。'})
].join('')});
