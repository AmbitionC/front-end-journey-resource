Spring Boot 自动配置把常见基础设施的 Bean 装配写成一组带条件的配置：应用引入相关类库、提供必要配置且没有自定义替代 Bean 时，框架才注册默认实现。它减少重复配置，同时给业务保留显式覆盖入口。

## 先区分依赖、配置候选和 Bean

Starter 是方便组合依赖的入口，不等于运行时服务，也不保证每个相关 Bean 都会创建。自动配置类是候选配方，条件满足后才参与容器装配；最终 Bean 的生命周期仍由 [Spring 容器](./spring-container.md)管理。

以 JDBC 为例：classpath 中存在数据库相关 API，只能说明有使用它的可能；是否启用数据源配置、是否已有业务定义的数据源、所需参数能否绑定成功，还需要分别判断。不能把“引了 starter”理解成“数据库一定连接成功”。

## 候选如何进入容器

以下以 [Spring Boot 3.5 的自定义自动配置合同](https://docs.spring.io/spring-boot/3.5/reference/features/developing-auto-configuration.html)为基准：

1. 应用通过 `@SpringBootApplication` 间接启用 `@EnableAutoConfiguration`；自动配置导入机制发现候选。
2. 库把候选类的全限定名逐行写入 `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`。候选通常使用 `@AutoConfiguration`，不依赖业务包的组件扫描偶然扫到。
3. 框架结合排除项、排序及条件判断处理这些候选，并向容器注册满足条件的 Bean 定义；随后容器按正常刷新流程创建所需实例。

老版本教程常讨论 `spring.factories`，不能把不同版本的候选注册位置混用。阅读源码时先固定 Boot 版本，再顺着自动配置导入器和条件评估看调用链。

![Spring Boot 从 AutoConfiguration.imports 发现自动配置候选，再评估类路径、属性及已有 Bean 等条件，匹配时注册默认 Bean 定义，不匹配则跳过。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/spring-boot-conditions-v1.dark.png)
*先区分候选发现、条件判断和实例创建；有候选不等于一定有默认 Bean。*

## 条件让默认值可用，也让用户能接管

| 条件 | 它回答的问题 | 常见误解 |
| --- | --- | --- |
| `@ConditionalOnClass` | 所需类型是否在 classpath | 有类不表示依赖服务已健康 |
| `@ConditionalOnMissingBean` | 容器是否尚无指定类型等匹配的 Bean | 不是每次调用前检查，而是装配时评估 |
| `@ConditionalOnProperty` | 配置项是否满足指定值及缺省策略 | 不写配置与显式 false 是否相同取决于条件声明 |
| Web、资源等条件 | 当前应用类型或运行环境是否适配 | 同一个 starter 在所有应用中不一定生效 |

例如一个可复用 SDK 可以提供如下默认 Bean。该示例假设 `NoticeClient` 类型已由依赖提供，重点是装配合同：

```java
@AutoConfiguration
@ConditionalOnClass(NoticeClient.class)
public class NoticeAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean(NoticeClient.class)
    NoticeClient noticeClient() {
        return new NoticeClient();
    }
}
```

业务自己声明一个 `NoticeClient` Bean 后，默认实现会退让。属性应通过 `@ConfigurationProperties` 等机制绑定到配置对象，再显式传给 Bean；自动配置发现与[外部配置优先级](./spring-external-config.md)是两个相关但不同的问题。

## 顺序与覆盖的边界

`before`、`after` 或相应排序注解用于控制自动配置的处理顺序，不能替代 Bean 的实际依赖关系。若一个 Bean 真正依赖另一个，应通过构造器或工厂方法参数表达。`@ConditionalOnMissingBean` 还受已处理的 Bean 定义影响，因此不要把它随意放进需要依赖偶然扫描顺序的普通配置中。

“约定优于配置”并不等于业务可以忽略条件。缺少配置、声明了替代 Bean、应用类型不同或显式排除，都可能使预期的默认 Bean 不存在；Bean 已存在也不意味着远端基础设施可用。

## 不生效时如何定位

先核对版本与实际依赖，再确认 imports 文件是否随 jar 打包、类名是否正确；随后检查条件报告，区分候选未被发现、条件不匹配和 Bean 创建失败。可在本地以 `--debug` 启动查看条件评估信息；如启用 Actuator 的 conditions 端点，应按运行环境限制暴露范围。显式排除不需要的自动配置有时是合理选择，但不能用排除掩盖真实的依赖或配置错误。

## 练一练

引入 starter 后没有拿到默认客户端，应该先改扫描路径吗？先查候选注册与条件报告，再确认业务是否已提供同类型 Bean。只有确定它本来是业务组件而不是自动配置候选时，扫描边界才是对应问题。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
<!-- interview-source-history:end -->

## 参考资料

- [Spring Boot 3.5：Creating Your Own Auto-configuration](https://docs.spring.io/spring-boot/3.5/reference/features/developing-auto-configuration.html)
