export const meta = {
  name: 'strategy-template-method-extension-points-v1',
  article: 'knowledge/backend/framework/strategy-template-method.md',
  alt: '策略由上下文委派给选定行为对象；模板方法由基类固定流程并在规定位置调用子类钩子，两种扩展点可以组合',
};
export default k => k.figure({
  h: 520,
  title: '策略替换一项行为，模板方法保留流程骨架',
  subtitle: '两种独立的设计视角；只在确有两类变化时组合',
  body: [
    k.panel({x:40,y:115,w:420,h:298,label:'策略：组合协作对象',tone:'info'}),
    k.panel({x:500,y:115,w:420,h:298,label:'模板方法：继承覆盖步骤',tone:'accent'}),
    k.box({x:70,y:161,w:360,h:78,title:'上下文对象',sub:'掌握流程，持有选定策略',tone:'info'}),
    k.arrow({points:[[250,239],[250,291]],label:'委派一项行为',labelAt:[345,269],tone:'info'}),
    k.box({x:70,y:291,w:360,h:78,title:'策略合同与当前实现',sub:'可选择算法 A 或 B',tone:'info'}),
    k.box({x:530,y:161,w:360,h:78,title:'基类模板入口',sub:'固定：读取 → 转换 → 写出',tone:'accent'}),
    k.arrow({points:[[710,239],[710,291]],label:'在规定位置调用',labelAt:[802,269],tone:'accent'}),
    k.box({x:530,y:291,w:360,h:78,title:'子类覆盖的钩子',sub:'只补充允许变化的步骤',tone:'accent'}),
    k.note({x:40,y:446,w:880,h:48,lead:'判断控制权：',text:'谁决定顺序，谁实现变化；写接口或继承一个类本身并不足以说明模式。'}),
  ].join(''),
});
