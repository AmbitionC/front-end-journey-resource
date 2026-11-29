export const meta = {
  name: 'db-transaction-lock-commit-coordination-v1',
  article: 'knowledge/backend/database/db-transaction-lock.md',
  alt: '启用binlog且双1配置的普通InnoDB事务，在执行阶段生成undo和redo，再经prepare、binlog写入同步和引擎commit；脏数据页不必在提交前全部写回',
};
export default k => k.figure({
  h: 620,
  title: '事务提交协调：prepare 之后才有最终 commit',
  subtitle: '普通 InnoDB 事务；启用 binlog，双 1 配置，日志与存储正常',
  body: [
    k.panel({x:40,y:116,w:880,h:100,label:'执行阶段：修改与日志逐步产生'}),
    k.text({x:70,y:163,text:'形成 undo 与 redo，修改内存数据页；不是提交时才生成三份日志',size:'body'}),
    k.arrow({points:[[160,216],[160,244]]}),
    k.box({x:40,y:248,w:240,h:94,title:'引擎 prepare',sub:'保留恢复所需信息\n不是最终提交',tone:'info'}),
    k.box({x:360,y:248,w:240,h:94,title:'binlog 写入 / 同步',sub:'Server 层协调\nsync_binlog = 1',tone:'accent'}),
    k.box({x:680,y:248,w:240,h:94,title:'引擎 commit',sub:'完成最终决议\n按合同返回结果',tone:'accent'}),
    k.arrow({points:[[280,295],[356,295]]}),
    k.arrow({points:[[600,295],[676,295]]}),
    k.panel({x:40,y:388,w:880,h:104,label:'崩溃恢复：联合检查 prepare 与有效 binlog 事务标识'}),
    k.text({x:70,y:439,text:'按恢复记录决定完成或撤回；不能看到任意 redo 就直接提交',size:'body'}),
    k.note({x:40,y:526,w:880,lead:'边界：',text:'日志生成、写入 OS 缓存与持久化有别；提交不要求全部脏页先写回。'}),
  ].join(''),
});
