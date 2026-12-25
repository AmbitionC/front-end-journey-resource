export const meta = {
 name: 'agent-skill-design-pdf-boundary-v1',
 article: 'knowledge/llm/agent/agent-skill-design.md',
 alt: 'Skill 把任务步骤与验收标准交给 Agent 按需加载，Agent 调用受控工具，运行时在执行前检查输入和权限，工具结果回来后按标准验收；Skill 本身不授予工具权限',
};
export default k => k.figure({
 h: 620,
 title: 'Skill 定义做法，运行时守住工具边界',
 subtitle: 'PDF 任务示例：说明可复用，执行与验收仍需分别检查',
 body: [
  k.box({x:40,y:126,w:250,h:90,title:'Skill：步骤与标准',sub:'判断扫描件 · 选择路径 · 验收',tone:'accent'}),
  k.box({x:360,y:126,w:230,h:90,title:'Agent：当前任务',sub:'按需加载，提出结构化动作',tone:'accent'}),
  k.box({x:660,y:126,w:260,h:90,title:'运行时：执行前检查',sub:'输入格式 · 用户与资源权限',tone:'warn'}),
  k.arrow({points:[[290,171],[360,171]],tone:'accent'}),
  k.arrow({points:[[590,171],[660,171]],tone:'warn'}),
  k.box({x:660,y:314,w:260,h:90,title:'Tool：提取或 OCR',sub:'获准后执行，保留页码来源',tone:'info'}),
  k.arrow({points:[[790,216],[790,314]],tone:'warn',label:'允许才执行',labelAt:[810,272],labelAnchor:'start'}),
  k.box({x:360,y:314,w:230,h:90,title:'结果检查',sub:'缺字段则待核对，不猜值补齐',tone:'accent'}),
  k.arrow({points:[[660,359],[590,359]],tone:'info'}),
  k.box({x:40,y:314,w:250,h:90,title:'交付可验证结果',sub:'结构化字段 + 原页引用',tone:'accent'}),
  k.arrow({points:[[360,359],[290,359]],tone:'accent'}),
  k.note({x:40,y:480,w:880,h:86,lead:'不要混淆：',text:'安装 Skill 不会自动授权工具；解析器返回成功，也不代表任务已完成。'}),
 ].join(''),
});
