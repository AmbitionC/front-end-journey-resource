export const meta={name:'spring-cloud-alibaba-roles-v1',article:'knowledge/backend/java/spring-cloud-alibaba.md',alt:'订单服务和库存服务向 Nacos 注册订阅，普通业务请求在两个服务之间直接传输；Sentinel 在服务内执行保护规则，RocketMQ 承载异步事件。'};
export default k=>k.figure({h:650,title:'注册中心提供实例信息，业务请求直达服务',subtitle:'Spring Cloud Alibaba 提供适配；各组件按需选用并保留独立故障边界',body:[
k.box({x:340,y:130,w:280,h:75,title:'Nacos',sub:'实例发现 / 配置分发',tone:'info'}),
k.frame({x:40,y:295,w:350,h:190,label:'订单服务进程'}),
k.box({x:70,y:340,w:290,h:60,title:'业务逻辑与调用客户端',tone:'accent'}),
k.box({x:70,y:420,w:290,h:45,title:'Sentinel：本地规则保护',titleSize:'body',tone:'warn'}),
k.box({x:600,y:340,w:290,h:60,title:'库存服务',sub:'业务 API',tone:'accent'}),
k.arrow({points:[[215,295],[215,165],[340,165]],both:true,dashed:true,tone:'info',label:'注册 / 订阅',labelAt:[205,255],labelAnchor:'end'}),
k.arrow({points:[[620,165],[745,165],[745,340]],both:true,dashed:true,tone:'info',label:'注册 / 订阅',labelAt:[755,255],labelAnchor:'start'}),
k.arrow({points:[[360,370],[600,370]],tone:'accent',label:'普通业务请求',labelAt:[480,355]}),
k.box({x:450,y:510,w:260,h:65,title:'RocketMQ',sub:'异步事件 / 消费重试',tone:'info'}),
k.arrow({points:[[390,450],[420,450],[420,542],[450,542]],dashed:true,tone:'info'}),
k.note({x:40,y:595,w:880,h:40,text:'服务发现、流量治理与异步消息解决不同问题，不能相互替代。'})].join('')});
