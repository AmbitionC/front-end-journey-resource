export const meta = {
  name: 'java-polymorphism-dispatch-method-selection-v1',
  article: 'knowledge/backend/java/java-polymorphism-dispatch.md',
  alt: '编译期按 Parent 引用确定 name 的调用合同；运行时接收者实际为 Child，查找合法重写后执行 Child.name，未重写时沿父类寻找',
};
export default k => k.figure({
  h: 420,
  title: '动态分派：既定调用合同，运行期选择实现',
  subtitle: 'Parent p = new Child(); p.name(); —— 假设 Child 合法重写 name',
  body: [
    k.box({x:40,y:144,w:190,h:105,title:'编译期类型',sub:'Parent 引用\n确定 name 合同',tone:'info'}),
    k.box({x:270,y:144,w:190,h:105,title:'实际接收对象',sub:'运行期类型为 Child\n引用为 null 则失败',tone:'accent'}),
    k.box({x:500,y:144,w:190,h:105,title:'查找合法重写',sub:'从实际类开始\n再按继承规则查找',tone:'accent'}),
    k.box({x:730,y:144,w:190,h:105,title:'执行 Child.name',sub:'本例的实际实现\n由 Child 提供',tone:'accent'}),
    k.arrow({points:[[230,196],[270,196]]}),
    k.arrow({points:[[460,196],[500,196]]}),
    k.arrow({points:[[690,196],[730,196]]}),
    k.text({x:480,y:293,text:'Child 未重写时，可以执行继承实现；不按运行期实参重新选择重载。',size:'body',anchor:'middle'}),
    k.note({x:40,y:331,w:880,h:48,lead:'语义与实现分开：',text:'查找规则不要求逐层扫描；分派表等实现必须保持相同可观察行为。'}),
  ].join(''),
});
