Spring 容器把“对象如何创建、依赖如何装配、生命周期由谁管理”集中表达为 Bean 定义。BeanFactory 提供基础工厂合同；ApplicationContext 在其之上集成资源、事件、国际化和环境等应用能力。两者是接口与实现的层次关系，不是两种互斥框架。

## 为什么区分定义与实例

Bean 定义是创建配方，实例是运行中的对象。同一类型可以有多个定义，作用域决定定义如何对应实例。因此 Spring singleton 表示每容器、每定义的一份实例，并非进程里某个类绝对只有一个对象。[Spring 6.2 Bean Scopes](https://docs.spring.io/spring-framework/reference/6.2/core/beans/factory-scopes.html)说明 singleton 与 prototype 等作用域。

![Spring 容器：配置类、组件扫描和 XML 先变成 Bean 定义（创建配方），ApplicationContext 在 BeanFactory 的取 Bean 与依赖注入之上再提供事件、资源、国际化和 Environment；按作用域从定义得到实例，singleton 是每个容器每个定义一份](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/spring-container-context-v1.dark.png)
*图：从左到右是定义的来路，下面一排是作用域决定的实例数量。*

## 接口关系怎样读

BeanFactory 定义 `getBean`、类型判断等基础能力。ApplicationContext 直接扩展 ListableBeanFactory、HierarchicalBeanFactory、EnvironmentCapable、MessageSource、ApplicationEventPublisher 和 ResourcePatternResolver；经接口继承再获得 BeanFactory 与 ResourceLoader 等合同。[6.2.19 ApplicationContext API](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/context/ApplicationContext.html)可以核对准确声明。

Listable 表达枚举或按类型查询，Hierarchical 表达父子容器查找，ResourcePatternResolver 提供资源模式解析。事件发布与国际化也是独立能力；它们不改变业务对象仍需定义依赖和生命周期的事实。

## 懒加载与预实例化并非绝对二分

常见 ApplicationContext 刷新时会预实例化非懒加载 singleton，以便较早发现依赖问题；但 lazy 配置等会改变时机。BeanFactory 的合同也不能简单概括成“所有 Bean 必定到 getBean 才创建”。要看所用实现、作用域和配置，而不是只背一个对比表。[BeanFactory API](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/beans/factory/BeanFactory.html)强调工厂访问与生命周期合同。

构造注入让必需依赖显式化，便于测试；装配阶段解析依赖并执行适用的初始化和后处理。工厂可能返回经过代理的对象，不能假定 `getBean` 的结果一定是原始实例。

## 作用域与资源释放

作用域回答“同一 Bean 定义在什么边界内复用同一实例”。Spring Framework 6.2 的内置作用域可按下表理解；这是作用域合同，不是六种类继承关系。

| 作用域 | 同一 Bean 定义的实例复用边界 | 环境与生命周期要点 |
|---|---|---|
| singleton（默认） | 每个 Spring 容器一份 | 不表示 JVM 全局唯一，也不自动保证线程安全 |
| prototype | 每次向容器请求该 Bean 时创建新实例 | 容器负责创建与初始化，使用方承担后续资源释放 |
| request | 同一次 HTTP 请求内复用 | 需要相应 Web 应用上下文及活动请求 |
| session | 同一个 HTTP Session 内复用 | 多个请求可以访问同一实例，仍须考虑并发 |
| application | 同一个 ServletContext 内复用 | 与每个 ApplicationContext 一份的 singleton 边界不同 |
| websocket | 同一个 WebSocket 会话内复用 | 用于 Spring 的 STOMP over WebSocket 场景，需对应基础设施 |

[Spring Framework 6.2.19 作用域文档](https://github.com/spring-projects/spring-framework/blob/v6.2.19/framework-docs/modules/ROOT/pages/core/beans/factory-scopes.adoc)给出了这些边界。普通非 Web 容器不能因为声明了 request 或 session 就自动具备请求环境；作用域决定的是对象身份与生命周期，也不能代替租户鉴权。

singleton 是共享实例，业务可变状态需要自己的并发设计，容器不会自动让它线程安全。prototype 每次请求该定义可创建新实例，但注入 singleton 时通常只取得当时那一份；若每次操作需要新对象，应使用恰当的 provider 或查找机制。

prototype 的完整销毁责任不由容器自动接管，使用方必须释放它持有的资源。request、session 等作用域还依赖相应 Web 环境，不是任意基础工厂都可以直接使用。[Spring 6.2 作用域文档](https://docs.spring.io/spring-framework/reference/6.2/core/beans/factory-scopes.html)界定这些边界。

## 循环依赖：三级缓存只能解决受限场景

循环依赖不是普通业务对象的循环引用，而是容器在创建和装配时再次要求取得仍在创建的 Bean。先区分“对象已实例化”和“依赖注入、初始化都已完成”：部分单例可提前暴露引用，才有继续装配的可能。构造器相互依赖时，双方尚未获得可提前暴露的实例，通常会抛出 BeanCurrentlyInCreationException；改成 setter 并不意味着所有循环都应当保留。[Spring 6.2 依赖注入文档](https://docs.spring.io/spring-framework/reference/6.2/core/beans/dependencies/factory-collaborators.html)说明了这一差别。

以 **Spring Framework 6.2.19** 的实现为例，常说的三级缓存分别是：

| 名称 | 保存什么 | 作用 |
|---|---|---|
| singletonObjects | 已完成创建并注册的单例对象 | 常规单例查找 |
| earlySingletonObjects | 已取得的早期单例引用 | 同一早期引用的复用 |
| singletonFactories | 获取早期引用的 ObjectFactory | 需要时通过后处理器取得适当的早期引用 |

在允许循环引用且满足单例创建条件的典型属性注入路径中，先实例化 A，再登记它的早期引用工厂；填充 A 的属性时需要 B，于是创建 B；填充 B 时又需要 A，就可能通过早期引用完成 B 的装配；A 随后继续初始化，完成后注册到 singletonObjects，并清理另外两个缓存中的对应项。这是有前提的说明，不保证任意初始化回调中的相互调用都安全。

三级中的工厂不是为同一个 Bean 创建三份对象。`getEarlyBeanReference` 允许适用的 SmartInstantiationAwareBeanPostProcessor 参与，早期引用可能是代理；若最终包装与已经注入的引用不一致，容器仍可能拒绝完成创建。不能把“有三级缓存”解释为自动解决所有 AOP 循环。上述路径可在[6.2.19 单例注册表](https://github.com/spring-projects/spring-framework/blob/v6.2.19/spring-beans/src/main/java/org/springframework/beans/factory/support/DefaultSingletonBeanRegistry.java)及[自动装配工厂](https://github.com/spring-projects/spring-framework/blob/v6.2.19/spring-beans/src/main/java/org/springframework/beans/factory/support/AbstractAutowireCapableBeanFactory.java)交叉核对。

版本和配置还决定这条路径是否被允许。上述 Framework 实现的 allowCircularReferences 默认字段为 true，但 **Spring Boot 的应用政策不能据此推断**：例如[Boot 2.7.18 属性表](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/application-properties.html#application-properties.core.spring.main.allow-circular-references)中，spring.main.allow-circular-references 默认是 false。这里用固定版本说明区别，不把某个版本的默认值推广到所有 Spring/Boot 应用。即使开启允许，也不覆盖构造器环、prototype 环或不兼容的代理包装场景。

设计时优先拆分共同职责、调整依赖方向；延迟查找或 provider 只能在明确需要时选择，并会改变失败时机。核验方案时同时检查版本、配置、作用域、注入方式与代理后的对象身份；启动成功也不能证明提前引用时业务方法能安全访问未完成初始化的状态。

## 从数据库预加载缓存，先决定需要哪个完成边界

“Spring 初始化时查数据库写缓存”不只有一个扩展点。先确认预热只依赖当前 Bean 的配置，还是需要常规 singleton 及其代理已经可用；再确认缓存缺失是否允许接流量。选择回调解决的是执行时机，数据库可用、预热成功和业务就绪仍是不同条件。下面是独立教学设计，不代表某份面经里的项目实际采用了这些方案。

| 扩展点 | 合适的工作与时机 | 主要边界 |
|---|---|---|
| `@PostConstruct`、InitializingBean.afterPropertiesSet、配置的 init 方法 | 依赖注入后的单 Bean 校验与本地数据结构准备 | 当前 Bean 仍处在初始化过程，不宜承担耗时的跨 Bean 数据库预热 |
| SmartInitializingSingleton.afterSingletonsInstantiated | 常规 singleton 预实例化结束后执行一次阶段性准备 | 不代表所有 lazy Bean 或其他作用域实例都已创建 |
| ContextRefreshedEvent 监听器 | 上下文完成初始化或刷新后触发工作 | 区分所属上下文，处理可能的再次刷新，避免重复执行 |
| Spring Boot 的 ApplicationRunner / CommandLineRunner | 容器刷新后执行有界启动任务，并在返回前确认所需准备完成 | 属于 Boot 扩展，不是所有 Spring 容器都具有；异步发出任务不等于等待完成 |

[Spring Framework 6.2.19 生命周期说明](https://github.com/spring-projects/spring-framework/blob/v6.2.19/framework-docs/modules/ROOT/pages/core/beans/factory-nature.adoc)指出，单 Bean 初始化回调在 singleton 创建锁内执行，应限制为配置校验或本地准备；耗时的初始化后活动可转向 SmartInitializingSingleton 或刷新事件。初始化回调针对原始 Bean，AOP 拦截尚未应用到该 Bean；不能期待给初始化方法加上事务注解，就自动经过自己的事务代理。需要事务时，应在恰当后期阶段调用已完成装配的独立事务服务，并验证实际代理边界。

生命周期先后也不能省略限定。SmartInitializingSingleton 只保证常规 singleton 已创建，不覆盖启动后按需创建的 lazy singleton，也不覆盖其他作用域；[它的官方合同](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/beans/factory/SmartInitializingSingleton.html)对此有明确限制。刷新事件则需要考虑上下文层级和实现是否支持再次刷新；不是每个 ApplicationContext 都能反复 refresh。[Spring 6.2.19 事件说明](https://github.com/spring-projects/spring-framework/blob/v6.2.19/framework-docs/modules/ROOT/pages/core/beans/context-introduction.adoc)区分了这些事件。

下图按常规 singleton 的正常启动路径说明回调位置，最后一段仅在使用 Boot 时适用。一次预热选择合适的扩展点即可，不应把相同查询挂到图中的每个节点。

![常规 singleton 的启动顺序：每个 Bean 先构造并注入依赖、再执行 PostConstruct 等本地初始化、再经 BeanPostProcessor 后处理；全部常规单例创建完后回调 SmartInitializingSingleton，再发布 ContextRefreshedEvent；使用 Spring Boot 时随后发布 ApplicationStartedEvent、执行 Runner，Runner 成功返回后才发布 ApplicationReadyEvent 并进入可接流量状态](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/spring-container-startup-order-v1.dark.png)
*图：三排分别是每个 Bean 的回调、全部单例之后的回调和 Boot 独有的阶段；一次预热只挑其中一个点。*

在 [Spring Boot 3.5.16 的启动合同](https://github.com/spring-projects/spring-boot/blob/v3.5.16/spring-boot-project/spring-boot-docs/src/docs/antora/modules/reference/pages/features/spring-application.adoc)中，ApplicationStartedEvent 位于上下文刷新后、Runner 前；ApplicationReadyEvent 在 Runner 执行后，随后发布 ACCEPTING_TRAFFIC 就绪状态。必需缓存可选择 Runner 中有界等待并传播失败。仍须让实际流量入口遵守 readiness：不能仅因端口已经监听就断言业务准备完成，也不能把所有缓存都认定为必须阻塞启动。

## 预热成功怎样定义，失败怎样处理

以下协议伪代码只说明决策，不是已经运行的 Spring 示例：

```text
在选定的启动扩展点：
  确认数据库及必需依赖已经可用
  在明确的查询范围、容量与时间预算内构造候选缓存快照
  校验候选数据完整性，再按读写双方约定的并发协议发布
  必需数据失败：传播启动失败或保持不可接流量，记录原因
  可选数据失败：按既定回源/降级方案运行，记录未预热状态
```

不要逐条覆盖共享缓存、只填到一半就宣告成功。先构造候选快照再发布，可以让读者避免观察半成品，但发布仍需一致的并发协议；单纯赋值、改用并发 Map 或把方法标注为异步，都不自动保证业务完整性。还要定义数据版本、刷新/失效、并发重复触发和多实例各自预热的成本，这些是应用设计选择，不是容器回调替你提供的保证。

如果预热必须后台持续运行，就明确初始就绪条件、失败重试、取消和关闭，按需求使用 Lifecycle/SmartLifecycle 管理运行阶段，而不是在初始化回调里创建一个无人管理的线程。超时也要落到实际数据库调用或任务取消合同中；外层“不再等待”不必然停止后台工作。验证时分别观察查询失败、超时、重复触发、读者看不到半成品、就绪状态和关闭后的任务停止。

## 验证一项容器设计

用两个定义与两种作用域验证实例身份；检查构造依赖缺失时的失败；验证初始化与关闭回调是否执行；再对有状态 singleton 做并发测试。事件、配置和资源能力分别验证，不以“应用成功启动”证明所有合同。

例如订单服务依赖库存接口时，先用假实现验证服务，再用真实容器检查装配。业务单测和容器装配测试关注不同问题，不应为了测试简单逻辑每次启动整个应用。这里给的是测试设计，没有声称已运行 Java/Spring 示例。

## 练一练

### 高频考点题 1：singleton 的含义

Spring 的 singleton 作用域指的是？

- A. 整个 JVM 进程里只有一个实例，所有容器共享
- B. 每次 getBean 都返回新实例
- C. 每个线程一个实例
- D. 每个容器、每个定义一份

**答案：D。** 同一类型可以有多个定义；singleton 也不等于线程安全，可变状态要自己设计并发。

### 高频考点题 2：三级缓存

Spring 三级缓存能解决哪类循环依赖？

- A. 所有循环依赖，包括构造器注入
- B. 只有 prototype 作用域之间的循环
- C. 单例、属性注入、允许循环引用的受限场景
- D. 三级缓存会为同一个 Bean 创建三份对象

**答案：C。** 它靠提前暴露早期引用来打破循环；构造器注入时对象还没实例化，无法提前暴露。Boot 的默认政策还要单独核对。

### 高频考点题 3：prototype 的销毁

prototype 作用域的 Bean 持有数据库连接，由谁负责释放？

- A. 使用方自己负责释放
- B. 容器关闭时会自动调用它的销毁方法
- C. JVM 的 GC 会自动关闭连接
- D. singleton Bean 会替它释放

**答案：A。** 容器不接管 prototype 的完整销毁；它持有的资源由使用方释放。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯云智二面：Spring、Java 内存模型与 IO 多路复用](../../../interview/tencent/ai/tencent-ai-32.md)
- [快手 Agent 开发二面关联题单：Hooks、锁与设计模式](../../../interview/kuaishou/ai/kuaishou-ai-22.md)
- [商盟支付 Java 开发实习一面：交易去重、并发与消息](../../../interview/shangmeng/ai/shangmeng-ai-1.md)
- [松鼠 AI 一面：分片上传、Java 基础与异步大模型链路](../../../interview/songshu/ai/songshu-ai-1.md)
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
<!-- interview-source-history:end -->

## 参考资料

核验于 2026-10-04；本文接口声明采用 Spring Framework 6.2.19，参考指南固定 6.2 分支。

- [Spring：BeanFactory API](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/beans/factory/BeanFactory.html)
- [Spring：ApplicationContext API](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/context/ApplicationContext.html)
- [Spring 6.2：Bean Scopes](https://docs.spring.io/spring-framework/reference/6.2/core/beans/factory-scopes.html)
- [Spring Framework 6.2.19：六种内置作用域与 Web 环境边界](https://github.com/spring-projects/spring-framework/blob/v6.2.19/framework-docs/modules/ROOT/pages/core/beans/factory-scopes.adoc)（作用域对照于 2026-12-14 核验）
- [Spring Framework 6.2.19：Bean 初始化、代理与创建锁边界](https://github.com/spring-projects/spring-framework/blob/v6.2.19/framework-docs/modules/ROOT/pages/core/beans/factory-nature.adoc)（缓存预加载增补于 2026-11-06 核验）
- [Spring Framework 6.2：SmartInitializingSingleton 回调合同](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/beans/factory/SmartInitializingSingleton.html)
- [Spring Framework 6.2.19：上下文事件与刷新边界](https://github.com/spring-projects/spring-framework/blob/v6.2.19/framework-docs/modules/ROOT/pages/core/beans/context-introduction.adoc)
- [Spring Boot 3.5.16：Runner、启动事件与就绪](https://github.com/spring-projects/spring-boot/blob/v3.5.16/spring-boot-project/spring-boot-docs/src/docs/antora/modules/reference/pages/features/spring-application.adoc)
- [Spring 6.2：循环依赖与构造注入](https://docs.spring.io/spring-framework/reference/6.2/core/beans/dependencies/factory-collaborators.html)（循环依赖增补于2026-11-15核验）
- [Spring Framework 6.2.19：DefaultSingletonBeanRegistry](https://github.com/spring-projects/spring-framework/blob/v6.2.19/spring-beans/src/main/java/org/springframework/beans/factory/support/DefaultSingletonBeanRegistry.java)
- [Spring Framework 6.2.19：AbstractAutowireCapableBeanFactory](https://github.com/spring-projects/spring-framework/blob/v6.2.19/spring-beans/src/main/java/org/springframework/beans/factory/support/AbstractAutowireCapableBeanFactory.java)
- [Spring Boot 2.7.18：循环引用配置及默认值](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/application-properties.html#application-properties.core.spring.main.allow-circular-references)
