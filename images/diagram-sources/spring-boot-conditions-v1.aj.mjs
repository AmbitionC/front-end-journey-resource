export const meta={name:'spring-boot-conditions-v1',article:'knowledge/backend/java/spring-boot-auto-configuration.md',alt:'Spring Boot 从 AutoConfiguration.imports 发现候选，按声明评估类路径、属性及已有 Bean 等条件；匹配时注册默认 Bean 定义，不匹配则跳过。'};
export default k=>k.figure({h:560,title:'自动配置：发现候选，再按条件装配',subtitle:'以 Spring Boot 3.5 为例；图示概念关系，不表示全部内部调用顺序',body:[
k.box({x:40,y:155,w:210,h:90,title:'imports 候选清单',sub:'库随 jar 提供'}),
k.box({x:335,y:155,w:200,h:90,title:'自动配置候选',sub:'排除项 / 处理顺序'}),
k.box({x:620,y:145,w:300,h:110,title:'按声明评估条件',sub:'类路径 / 属性 / 已有 Bean',tone:'accent'}),
k.arrow({points:[[250,200],[335,200]]}),k.arrow({points:[[535,200],[620,200]]}),
k.box({x:550,y:365,w:175,h:80,title:'注册默认定义',sub:'随后按需创建实例',tone:'accent'}),
k.box({x:745,y:365,w:175,h:80,title:'跳过该配置',sub:'可查看条件报告',tone:'warn'}),
k.arrow({points:[[675,255],[675,305],[637,305],[637,365]],tone:'accent',label:'条件匹配',labelAt:[625,295]}),
k.arrow({points:[[845,255],[845,365]],tone:'warn',label:'条件不匹配',labelAt:[835,315],labelAnchor:'end'}),
k.note({x:40,y:480,w:880,h:55,text:'业务已有匹配 Bean 时，带 ConditionalOnMissingBean 的默认实现退让。'})].join('')});
