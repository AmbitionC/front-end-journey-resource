export const meta = {
  name: 'java-functional-interfaces-target-evaluation-v1',
  article: 'knowledge/backend/java/java-functional-interfaces.md',
  alt: '编译器先由赋值或调用上下文确定目标函数式接口，再检查参数返回合同；求值取得对象引用，调用接口方法才执行 lambda 体',
};
export default k => k.figure({
  h: 525,
  title: 'Lambda：先确定接口合同，再区分求值与执行',
  subtitle: 'Java SE 21 语义；不限定生成类布局，也不保证每次求值分配新对象',
  body: [
    k.text({x:40,y:132,text:'编译期：上下文提供目标类型',size:'heading',tone:'info'}),
    k.box({x:40,y:155,w:260,h:85,title:'赋值或方法参数',sub:'例如 list.sort(...)',tone:'info'}),
    k.box({x:350,y:155,w:260,h:85,title:'目标函数式接口',sub:'例如 Comparator<T>',tone:'info'}),
    k.box({x:660,y:155,w:260,h:85,title:'检查函数合同',sub:'参数 · 返回 · 异常兼容',tone:'info'}),
    k.arrow({points:[[300,197],[350,197]]}),
    k.arrow({points:[[610,197],[660,197]]}),
    k.text({x:40,y:294,text:'运行期：取得引用，不等于立即执行函数体',size:'heading',tone:'accent'}),
    k.box({x:40,y:317,w:260,h:85,title:'求值 lambda 表达式',sub:'取得新实例或可复用实例',tone:'accent'}),
    k.box({x:350,y:317,w:260,h:85,title:'保存对象引用',sub:'实现目标接口合同',tone:'accent'}),
    k.box({x:660,y:317,w:260,h:85,title:'执行 lambda 体',sub:'调用 compare / run 等方法',tone:'accent'}),
    k.arrow({points:[[300,359],[350,359]]}),
    k.arrow({points:[[610,359],[660,359]]}),
    k.note({x:40,y:443,w:880,h:48,lead:'先问上下文：',text:'排序可以用 Comparator，任务可以用 Runnable，并非固定某一个接口。'}),
  ].join(''),
});
